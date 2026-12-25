import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { calculateCartGroups, CartItemInput } from "@/lib/marketplace";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const CartItemSchema = z.object({
  productVariantId: z.string().regex(/^[a-f\d]{24}$/i),
  shopId: z.string().regex(/^[a-f\d]{24}$/i),
  branchId: z.string().regex(/^[a-f\d]{24}$/i),
  quantity: z.number().int().min(1).max(99).default(1),
});

function getSessionId(request: Request): string | null {
  const match = request.headers.get("cookie")?.match(/(?:^|;\s*)anzaloti-cart=([0-9a-f-]{36})(?:;|$)/i);
  return match?.[1] || null;
}

function jsonResponse(
  body: unknown,
  status: number,
  sessionId?: string,
  setSessionCookie = false
) {
  const response = NextResponse.json(body, { status });
  if (sessionId && setSessionCookie) {
    response.cookies.set("anzaloti-cart", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}

async function getCartForRequest(request: Request, userId?: string) {
  if (userId) {
    return prisma.cart.findFirst({ where: { customerId: userId }, include: { items: true } });
  }
  const sessionId = getSessionId(request);
  if (!sessionId) return null;
  return prisma.cart.findUnique({ where: { sessionId }, include: { items: true } });
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user && session.user.role !== UserRole.Customer) {
      return jsonResponse({
        success: true,
        cart: null,
        items: [],
        calculation: {
          shopGroups: [],
          totalItemCount: 0,
          totalSubtotal: 0,
          totalDeliveryFee: 0,
          grandTotal: 0,
        },
      }, 200);
    }
    const userId = session?.user?.id;
    const sessionId = userId ? null : getSessionId(request) || crypto.randomUUID();

    const cart = userId
      ? await prisma.cart.findFirst({ where: { customerId: userId }, include: { items: true } })
      : await prisma.cart.findUnique({ where: { sessionId: sessionId! }, include: { items: true } });

    if (!cart || cart.items.length === 0) {
      return jsonResponse({
        success: true,
        cart: null,
        items: [],
        calculation: {
          shopGroups: [],
          totalItemCount: 0,
          totalSubtotal: 0,
          totalDeliveryFee: 0,
          grandTotal: 0,
        },
      }, 200, sessionId || undefined, !userId && !getSessionId(request));
    }

    const variantIds = Array.from(new Set(cart.items.map((item) => item.productVariantId)));
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: {
          select: {
            id: true,
            nameEn: true,
            nameSo: true,
            images: { take: 1, orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });
    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
    if (variants.length !== variantIds.length) {
      return jsonResponse({ success: false, error: "One or more cart products are no longer available." }, 409);
    }

    const shopIds = Array.from(new Set(cart.items.map((item) => item.shopId)));
    const shops = await prisma.shop.findMany({
      where: { id: { in: shopIds } },
      select: { id: true, name: true },
    });
    const shopMap = new Map(shops.map((shop) => [shop.id, shop.name]));

    const branchIds = Array.from(new Set(cart.items.map((item) => item.branchId)));
    const branches = await prisma.branch.findMany({
      where: { id: { in: branchIds } },
      select: { id: true, name: true },
    });
    const branchMap = new Map(branches.map((branch) => [branch.id, branch.name]));

    const cartItems: CartItemInput[] = cart.items.map((item) => {
      const variant = variantMap.get(item.productVariantId)!;
      return {
        id: item.id,
        productVariantId: item.productVariantId,
        shopId: item.shopId,
        shopName: shopMap.get(item.shopId) || "Shop",
        branchId: item.branchId,
        branchName: branchMap.get(item.branchId) || "Branch",
        productName: variant.product.nameEn,
        productImage: variant.product.images[0]?.fileUrl || "/placeholder-product.png",
        sku: variant.sku,
        quantity: item.quantity,
        unitPrice: variant.price,
        deliveryMethod: "Anzaloti-Delivery",
      };
    });

    return jsonResponse({
      success: true,
      cartId: cart.id,
      items: cartItems,
      calculation: calculateCartGroups(cartItems),
    }, 200, sessionId || undefined, !userId && !getSessionId(request));
  } catch (error: unknown) {
    console.error("[Get Cart Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load cart." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user && session.user.role !== UserRole.Customer) {
      return NextResponse.json({ success: false, error: "Only customers can add products to a cart." }, { status: 403 });
    }
    const parsed = CartItemSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const userId = session?.user?.id;
    const sessionId = userId ? null : getSessionId(request) || crypto.randomUUID();
    const { productVariantId, shopId, branchId, quantity } = parsed.data;
    const variant = await prisma.productVariant.findUnique({
      where: { id: productVariantId },
      include: { product: { include: { shop: { select: { status: true } } } } },
    });
    const branch = await prisma.branch.findUnique({
      where: { id: branchId },
      select: { id: true, shopId: true, isActive: true },
    });
    const productIsApproved = variant?.product.status === "Approved" ||
      (variant?.product.status === "PendingApproval" && Boolean(variant.product.approvedVersion));
    if (
      !variant?.isActive ||
      !productIsApproved ||
      variant.product.shopId !== shopId ||
      variant.product.shop.status !== "Approved" ||
      !branch?.isActive ||
      branch.shopId !== shopId
    ) {
      return NextResponse.json({ success: false, error: "Product or branch is not available." }, { status: 409 });
    }

    let cart = await getCartForRequest(request, userId);
    if (!cart) {
      cart = await prisma.cart.create({
        data: { customerId: userId || null, sessionId },
        include: { items: true },
      });
    }
    const existingItem = cart.items.find(
      (item) => item.productVariantId === productVariantId && item.branchId === branchId
    );
    if ((existingItem?.quantity || 0) + quantity > 99) {
      return NextResponse.json({ success: false, error: "Maximum quantity per product is 99." }, { status: 400 });
    }
    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productVariantId, shopId, branchId, quantity },
      });
    }

    return jsonResponse({ success: true, message: "Item added to cart." }, 200, sessionId || undefined, !userId && !getSessionId(request));
  } catch (error: unknown) {
    console.error("[Add Cart Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to add item to cart." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user && session.user.role !== UserRole.Customer) {
      return NextResponse.json({ success: false, error: "Only customers can update a shopping cart." }, { status: 403 });
    }
    const body = await request.json();
    const parsed = z.object({
      itemId: z.string().regex(/^[a-f\d]{24}$/i),
      quantity: z.number().int().min(0).max(99),
    }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const cart = await getCartForRequest(request, session?.user?.id);
    if (!cart) return NextResponse.json({ success: false, error: "Cart not found." }, { status: 404 });

    const changed = parsed.data.quantity === 0
      ? await prisma.cartItem.deleteMany({ where: { id: parsed.data.itemId, cartId: cart.id } })
      : await prisma.cartItem.updateMany({
          where: { id: parsed.data.itemId, cartId: cart.id },
          data: { quantity: parsed.data.quantity },
        });
    if (changed.count !== 1) {
      return NextResponse.json({ success: false, error: "Cart item not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("[Update Cart Item Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to update cart item." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user && session.user.role !== UserRole.Customer) {
      return NextResponse.json({ success: false, error: "Only customers can modify a shopping cart." }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");
    const clearAll = searchParams.get("clearAll") === "true";
    if (itemId && !/^[a-f\d]{24}$/i.test(itemId)) {
      return NextResponse.json({ success: false, error: "Invalid cart item." }, { status: 400 });
    }
    const cart = await getCartForRequest(request, session?.user?.id);
    if (!cart) return NextResponse.json({ success: false, error: "Cart not found." }, { status: 404 });

    if (itemId) {
      const deleted = await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
      if (deleted.count !== 1) return NextResponse.json({ success: false, error: "Cart item not found." }, { status: 404 });
      return NextResponse.json({ success: true, message: "Item removed." });
    }
    if (clearAll) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      return NextResponse.json({ success: true, message: "Cart cleared." });
    }
    return NextResponse.json({ success: false, error: "itemId or clearAll required." }, { status: 400 });
  } catch (error: unknown) {
    console.error("[Delete Cart Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to modify cart." }, { status: 500 });
  }
}
