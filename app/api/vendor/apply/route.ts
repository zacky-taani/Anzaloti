import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole, ShopStatus, ShopPlan } from "@/types";

const VendorApplySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email(),
  phone: z.string().trim().min(5).max(32),
  shopName: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional(),
  plan: z.nativeEnum(ShopPlan).default(ShopPlan.Starter),
  documents: z.array(
    z.object({
      documentType: z.string().trim().min(1).max(40),
      fileUrl: z.string().regex(/^\/api\/uploads\/kyc\/[A-Za-z0-9_-]{1,40}\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/),
      fileName: z.string().trim().min(1).max(255),
      fileSize: z.number().int().positive().max(5 * 1024 * 1024),
      mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
    })
  ).min(1).max(10),
});

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.Customer, UserRole.ShopOwner);
    if ("response" in auth) return auth.response;

    const body = await request.json();
    const validation = VendorApplySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email, phone, shopName, description, plan, documents } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();
    const sessionEmail = auth.session.user.email?.toLowerCase().trim();

    if (!sessionEmail || normalizedEmail !== sessionEmail) {
      return NextResponse.json(
        { success: false, error: "The application email must match your signed-in account." },
        { status: 403 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.session.user.id },
    });

    if (!user || user.email !== normalizedEmail || !user.isActive) {
      return NextResponse.json({ success: false, error: "Account is unavailable." }, { status: 403 });
    }

    if (user.role !== UserRole.Customer && user.role !== UserRole.ShopOwner) {
      return NextResponse.json({ success: false, error: "This account cannot apply to operate a shop." }, { status: 403 });
    }
    if (documents.some((doc) => doc.fileUrl.split("/")[4] !== user.id)) {
      return NextResponse.json({ success: false, error: "Uploaded documents must belong to the signed-in account." }, { status: 403 });
    }

    if (user.shopId) {
      const existingShop = await prisma.shop.findUnique({
        where: { id: user.shopId },
        include: { applications: { orderBy: { submittedAt: "desc" } } },
      });

      if (!existingShop || existingShop.ownerId !== user.id) {
        return NextResponse.json({ success: false, error: "Existing shop ownership could not be verified." }, { status: 409 });
      }

      if (existingShop.status === ShopStatus.Approved) {
        return NextResponse.json({ success: false, error: "Shop is already approved." }, { status: 409 });
      }
      if (existingShop.status === ShopStatus.Pending) {
        return NextResponse.json({ success: false, error: "Application is currently under review." }, { status: 409 });
      }
      if (existingShop.status !== ShopStatus.Rejected) {
        return NextResponse.json({ success: false, error: "This shop is not eligible for reapplication." }, { status: 409 });
      }
      if (existingShop.attemptCount >= 3) {
        return NextResponse.json({ success: false, error: "Maximum reapplication attempts (3) reached." }, { status: 403 });
      }

      if (existingShop.rejectedAt) {
        const cooldownDays = Number(process.env.REAPPLICATION_COOLDOWN_DAYS) || 7;
        const cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;
        const remainingMs = cooldownMs - (Date.now() - existingShop.rejectedAt.getTime());
        if (remainingMs > 0) {
          const remainingDays = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
          return NextResponse.json(
            { success: false, error: `You can reapply in approximately ${remainingDays} day(s).`, remainingDays },
            { status: 429 }
          );
        }
      }

      const nextAttempt = existingShop.attemptCount + 1;
      const application = await prisma.$transaction(async (tx) => {
        await tx.shop.update({
          where: { id: existingShop.id },
          data: {
            name: shopName,
            description: description || existingShop.description,
            phone,
            plan,
            status: ShopStatus.Pending,
            attemptCount: nextAttempt,
            rejectionReason: null,
            rejectedAt: null,
          },
        });
        return tx.shopApplication.create({
          data: {
            shopId: existingShop.id,
            attemptNumber: nextAttempt,
            status: ShopStatus.Pending,
            documents: {
              create: documents.map((doc) => ({
                documentType: doc.documentType,
                fileUrl: doc.fileUrl,
                fileName: doc.fileName,
                fileSize: doc.fileSize,
                mimeType: doc.mimeType,
              })),
            },
          },
        });
      });

      return NextResponse.json({
        success: true,
        message: `Reapplication #${nextAttempt} submitted successfully.`,
        shopId: existingShop.id,
        applicationId: application.id,
      }, { status: 201 });
    }

    const slugBase = shopName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "shop";
    const slug = `${slugBase}-${crypto.randomBytes(3).toString("hex")}`;

    const result = await prisma.$transaction(async (tx) => {
      const shop = await tx.shop.create({
        data: {
          name: shopName,
          slug,
          description,
          status: ShopStatus.Pending,
          plan,
          ownerId: user.id,
          phone,
          email: normalizedEmail,
          attemptCount: 1,
        },
      });

      const application = await tx.shopApplication.create({
        data: {
          shopId: shop.id,
          attemptNumber: 1,
          status: ShopStatus.Pending,
          documents: {
            create: documents.map((doc) => ({
              documentType: doc.documentType,
              fileUrl: doc.fileUrl,
              fileName: doc.fileName,
              fileSize: doc.fileSize,
              mimeType: doc.mimeType,
            })),
          },
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { name, phone, role: UserRole.ShopOwner, shopId: shop.id },
      });

      return { shop, application };
    });

    return NextResponse.json({
      success: true,
      message: "Vendor application submitted successfully for admin review.",
      shopId: result.shop.id,
      applicationId: result.application.id,
    }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Vendor Apply Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
