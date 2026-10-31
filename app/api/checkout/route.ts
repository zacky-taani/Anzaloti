import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  CheckoutInputSchema,
  calculateCommissions,
  generateOrderNumber,
  generateDeliveryOtp,
  ORDER_EXPIRY_MINUTES,
  DEFAULT_DELIVERY_FEE,
  roundCurrency,
} from "@/lib/marketplace";

import { checkIpRateLimit } from "@/lib/auth-security";

export const dynamic = "force-dynamic";

class CheckoutConflictError extends Error {}

function getGuestCartSessionId(request: Request): string | null {
  const match = request.headers.get("cookie")?.match(/(?:^|;\s*)anzaloti-cart=([0-9a-f-]{36})(?:;|$)/i);
  return match?.[1] || null;
}

type CheckoutItem = {
  productVariantId: string;
  shopId: string;
  branchId: string;
  quantity: number;
  deliveryMethod: "Anzaloti-Delivery" | "Pickup";
  unitPrice: number;
  productName: string;
  sku: string;
};

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateLimit = checkIpRateLimit(`checkout_${ip}`, 15, 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many checkout attempts. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
      );
    }

    const session = await getServerSession(authOptions);
    if (session?.user && session.user.role !== "Customer") {
      return NextResponse.json({ success: false, error: "Only customers can place orders." }, { status: 403 });
    }

    const validation = CheckoutInputSchema.safeParse(await request.json());
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { customerName, contactPhone, shippingAddress, notes, items } = validation.data;
    const customerId = session?.user?.id || await createGuestCustomerId(contactPhone, customerName);
    const guestCartSessionId = session?.user?.id ? null : getGuestCartSessionId(request);

    const variantIds = Array.from(new Set(items.map((item) => item.productVariantId)));
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, isActive: true },
      include: { product: { include: { shop: { select: { id: true, status: true } } } } },
    });
    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
    if (variantMap.size !== variantIds.length) {
      return NextResponse.json({ success: false, error: "One or more products are unavailable." }, { status: 409 });
    }

    const branchIds = Array.from(new Set(items.map((item) => item.branchId)));
    const branches = await prisma.branch.findMany({
      where: { id: { in: branchIds }, isActive: true },
      select: { id: true, shopId: true },
    });
    const branchMap = new Map(branches.map((branch) => [branch.id, branch]));

    const normalizedItems = new Map<string, CheckoutItem>();

    for (const item of items) {
      const variant = variantMap.get(item.productVariantId);
      const branch = branchMap.get(item.branchId);
      const product = variant?.product;
      const isApprovedProduct = product?.status === "Approved" ||
        (product?.status === "PendingApproval" && Boolean(product.approvedVersion));
      if (
        !variant ||
        !product ||
        !branch ||
        !isApprovedProduct ||
        product.shop.status !== "Approved" ||
        branch.shopId !== product.shopId
      ) {
        return NextResponse.json(
          { success: false, error: "A selected product or branch is not available for purchase." },
          { status: 409 }
        );
      }

      const key = `${variant.id}:${branch.id}:${item.deliveryMethod}`;
      const existing = normalizedItems.get(key);
      const quantity = (existing?.quantity || 0) + item.quantity;
      if (quantity > 99) {
        return NextResponse.json({ success: false, error: "Maximum quantity per product is 99." }, { status: 400 });
      }
      normalizedItems.set(key, {
        productVariantId: variant.id,
        shopId: product.shopId,
        branchId: branch.id,
        quantity,
        deliveryMethod: item.deliveryMethod,
        unitPrice: variant.price,
        productName: product.nameEn,
        sku: variant.sku,
      });
    }

    const groups = new Map<string, CheckoutItem[]>();
    for (const item of normalizedItems.values()) {
      const key = `${item.shopId}:${item.branchId}:${item.deliveryMethod}`;
      const group = groups.get(key) || [];
      group.push(item);
      groups.set(key, group);
    }

    const expiresAt = new Date(Date.now() + ORDER_EXPIRY_MINUTES * 60 * 1000);
    const createdOrders = await prisma.$transaction(async (tx) => {
      const orders = [];
      for (const shopItems of groups.values()) {
        const { shopId, branchId, deliveryMethod } = shopItems[0];
        const stockStates = [];
        for (const item of shopItems) {
          const stock = await tx.stockLevel.findUnique({
            where: {
              productVariantId_branchId: {
                productVariantId: item.productVariantId,
                branchId: item.branchId,
              },
            },
          });
          if (!stock || (stock.quantity < item.quantity && !stock.allowBackorders)) {
            throw new CheckoutConflictError(`Insufficient stock for ${item.productName}.`);
          }
          const reservedQuantity = Math.min(stock.quantity, item.quantity);
          stockStates.push({
            item,
            stock,
            reservedQuantity,
            isBackordered: reservedQuantity < item.quantity,
          });
        }

        const subtotal = roundCurrency(
          shopItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
        );
        const deliveryFee = deliveryMethod === "Pickup" ? 0 : DEFAULT_DELIVERY_FEE;
        const total = roundCurrency(subtotal + deliveryFee);
        const commissions = calculateCommissions(subtotal, deliveryFee, deliveryMethod);
        const order = await tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            customerId,
            shopId,
            branchId,
            status: "PendingPayment",
            deliveryMethod,
            deliveryFee,
            subtotal,
            total,
            commissionProduct: commissions.productCommission,
            commissionDelivery: commissions.deliveryCommission,
            vendorNet: commissions.vendorNet,
            shippingAddress,
            contactPhone,
            customerName,
            notes: notes || null,
            paymentStatus: "Pending",
            deliveryOtp: generateDeliveryOtp(),
            expiresAt,
            items: {
              create: stockStates.map(({ item, isBackordered, reservedQuantity }) => ({
                productVariantId: item.productVariantId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: roundCurrency(item.unitPrice * item.quantity),
                productName: item.productName,
                sku: item.sku,
                isBackordered,
                reservedQuantity,
              })),
            },
            statusHistory: {
              create: {
                status: "PendingPayment",
                changedBy: customerId,
                note: "Order created at checkout",
              },
            },
          },
          include: { items: true },
        });

        for (const { item, stock, reservedQuantity } of stockStates) {
          const reserved = await tx.stockLevel.updateMany({
            where: {
              productVariantId: item.productVariantId,
              branchId: item.branchId,
              quantity: stock.quantity,
              reserved: stock.reserved,
            },
            data: {
              quantity: stock.quantity - reservedQuantity,
              reserved: { increment: reservedQuantity },
            },
          });
          if (reserved.count !== 1) {
            throw new CheckoutConflictError(`Stock changed while placing ${item.productName}. Please retry.`);
          }
          await tx.stockMovement.create({
            data: {
              productVariantId: item.productVariantId,
              branchId: item.branchId,
              movementType: "Sale",
              quantityBefore: stock.quantity,
              quantityAfter: stock.quantity - reservedQuantity,
              delta: -reservedQuantity,
              actorId: customerId,
              reason: "Stock reserved for checkout",
              referenceId: order.id,
            },
          });
        }

        orders.push(order);
      }
      const cart = session?.user?.id
        ? await tx.cart.findFirst({ where: { customerId: session.user.id } })
        : guestCartSessionId
          ? await tx.cart.findUnique({ where: { sessionId: guestCartSessionId } })
          : null;
      if (cart) {
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }
      return orders;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully.",
        orders: createdOrders,
        expiresAt: expiresAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof CheckoutConflictError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    const msg = error instanceof Error ? error.message : "Failed to place order";
    console.error("[Checkout Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

async function createGuestCustomerId(phone: string, name: string): Promise<string> {
  const guestEmail = `guest_${crypto.randomUUID()}@anzaloti.customer`;
  const guest = await prisma.user.create({
    data: {
      phone,
      name,
      email: guestEmail,
      role: "Customer",
    },
    select: { id: true },
  });
  return guest.id;
}
