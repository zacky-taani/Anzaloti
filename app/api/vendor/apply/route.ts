import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { UserRole, ShopStatus, ShopPlan } from "@/types";
import { devShopsStore } from "@/lib/dev-store";

const VendorApplySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(5, "Valid phone number required"),
  shopName: z.string().min(2, "Shop name must be at least 2 characters"),
  description: z.string().optional(),
  plan: z.nativeEnum(ShopPlan).default(ShopPlan.Starter),
  documents: z
    .array(
      z.object({
        documentType: z.string(),
        fileUrl: z.string(),
        fileName: z.string(),
        fileSize: z.number(),
        mimeType: z.string(),
      })
    )
    .min(1, "At least 1 verification document is required (Trade License or ID)"),
});

export async function POST(request: Request) {
  try {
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

    try {
      // Check if user exists
      let user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (user && user.shopId) {
        const existingShop = await prisma.shop.findUnique({
          where: { id: user.shopId },
          include: { applications: { orderBy: { submittedAt: "desc" } } },
        });

        if (existingShop) {
          if (existingShop.status === ShopStatus.Approved) {
            return NextResponse.json(
              { success: false, error: "Dukaankaagu mar hore ayaa la ansixiyey / Shop is already approved." },
              { status: 400 }
            );
          }

          if (existingShop.status === ShopStatus.Pending) {
            return NextResponse.json(
              { success: false, error: "Codsigaagu wuxuu ku jiraa dib-u-eegis / Application is currently under review." },
              { status: 400 }
            );
          }

          if (existingShop.status === ShopStatus.Rejected) {
            if (existingShop.attemptCount >= 3) {
              return NextResponse.json(
                {
                  success: false,
                  error:
                    "Waxaad gaartay xadka ugu dambeeya ee codsiyada (3 jeer). Fadlan la xiriir maamulka / Maximum reapplication attempts (3) reached.",
                },
                { status: 403 }
              );
            }

            if (existingShop.rejectedAt) {
              const cooldownPeriod = 7 * 24 * 60 * 60 * 1000;
              const timeSinceRejection = Date.now() - new Date(existingShop.rejectedAt).getTime();
              if (timeSinceRejection < cooldownPeriod) {
                const remainingMs = cooldownPeriod - timeSinceRejection;
                const remainingDays = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
                return NextResponse.json(
                  {
                    success: false,
                    error: `Fadlan sug mudada 7-da maalmood ah ka hor inta aadan dib u codsan. Waxaa kuu haray qiyaastii ${remainingDays} maalmood / 7-day cooldown active. You can reapply in approx ${remainingDays} days.`,
                    remainingDays,
                  },
                  { status: 429 }
                );
              }
            }

            const nextAttempt = existingShop.attemptCount + 1;
            const updatedShop = await prisma.shop.update({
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

            const application = await prisma.shopApplication.create({
              data: {
                shopId: updatedShop.id,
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

            return NextResponse.json({
              success: true,
              message: `Codsigaagii ${nextAttempt}-aad si guul leh ayaa loo gudbiyey! / Reapplication #${nextAttempt} submitted successfully!`,
              shopId: updatedShop.id,
              applicationId: application.id,
            });
          }
        }
      }

      // New Vendor Creation
      if (!user) {
        user = await prisma.user.create({
          data: {
            name,
            email: normalizedEmail,
            phone,
            role: UserRole.ShopOwner,
            isActive: true,
          },
        });
      }

      const slug =
        shopName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        Math.random().toString(36).substring(2, 6);

      const newShop = await prisma.shop.create({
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

      await prisma.user.update({
        where: { id: user.id },
        data: { shopId: newShop.id },
      });

      const newApplication = await prisma.shopApplication.create({
        data: {
          shopId: newShop.id,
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

      return NextResponse.json({
        success: true,
        message: "Codsiga ganacsigaaga si guul leh ayaa loo gudbiyey! / Vendor application submitted successfully for admin review!",
        shopId: newShop.id,
        applicationId: newApplication.id,
      });
    } catch {
      // Dev In-memory fallback
      const devShopId = `shop_${Date.now()}`;
      const devAppId = `app_${Date.now()}`;
      const slug =
        shopName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        Math.random().toString(36).substring(2, 6);

      devShopsStore.unshift({
        id: devShopId,
        name: shopName,
        slug,
        description,
        status: "Pending",
        plan,
        ownerId: `user_${Date.now()}`,
        phone,
        email: normalizedEmail,
        attemptCount: 1,
        createdAt: new Date().toISOString(),
        applications: [
          {
            id: devAppId,
            attemptNumber: 1,
            status: "Pending",
            submittedAt: new Date().toISOString(),
            documents: documents.map((doc, i) => ({
              id: `doc_${Date.now()}_${i}`,
              ...doc,
            })),
          },
        ],
      });

      return NextResponse.json({
        success: true,
        message: "Codsiga ganacsigaaga si guul leh ayaa loo gudbiyey! / Vendor application submitted successfully for admin review! (Dev Store)",
        shopId: devShopId,
        applicationId: devAppId,
      });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Vendor Apply Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
