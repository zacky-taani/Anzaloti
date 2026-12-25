import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { UserRole, ShopStatus, ShopPlan } from "../types";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Admin & Phase 2 Sample Shops...");

  // 1. Seed System Admin
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@anzaloti.com";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  const adminPasswordHash = adminPassword ? await bcrypt.hash(adminPassword, 12) : undefined;
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Anzaloti System Admin",
        phone: "+252610000001",
        role: UserRole.SystemAdmin,
        isActive: true,
        ...(adminPasswordHash ? { passwordHash: adminPasswordHash } : {}),
      },
    });
    console.log("Created System Admin:", admin.email);
  } else {
    await prisma.user.update({
      where: { id: admin.id },
      data: {
        role: UserRole.SystemAdmin,
        isActive: true,
        ...(adminPasswordHash && !admin.passwordHash ? { passwordHash: adminPasswordHash } : {}),
      },
    });
    console.log("Updated System Admin role:", admin.email);
  }

  // 2. Seed Vendor with Pending KYC Shop
  const vendorEmail = "vendor.somalia@example.com";
  let vendor = await prisma.user.findUnique({ where: { email: vendorEmail } });
  if (!vendor) {
    vendor = await prisma.user.create({
      data: {
        email: vendorEmail,
        name: "Axmed Xasan Cali",
        phone: "+252615112233",
        role: UserRole.ShopOwner,
        isActive: true,
      },
    });
  }

  // Check shop
  let shop = await prisma.shop.findFirst({ where: { ownerId: vendor.id } });
  if (!shop) {
    shop = await prisma.shop.create({
      data: {
        name: "Bakaara Fresh Supermarket",
        slug: "bakaara-fresh-supermarket",
        description: "Leading fresh produce & grocery retailer in Bakaara Market Mogadishu",
        status: ShopStatus.Pending,
        plan: ShopPlan.Standard,
        ownerId: vendor.id,
        phone: "+252615112233",
        email: vendorEmail,
        tradeLicense: "TL-SOM-2026-8849",
        attemptCount: 1,
      },
    });

    await prisma.user.update({
      where: { id: vendor.id },
      data: { shopId: shop.id },
    });

    const app = await prisma.shopApplication.create({
      data: {
        shopId: shop.id,
        attemptNumber: 1,
        status: ShopStatus.Pending,
        documents: {
          create: [
            {
              documentType: "TradeLicense",
              fileUrl: "/uploads/kyc/sample-license.pdf",
              fileName: "Bakaara_Trade_License_2026.pdf",
              fileSize: 1048576,
              mimeType: "application/pdf",
            },
            {
              documentType: "NationalId",
              fileUrl: "/uploads/kyc/sample-id.jpg",
              fileName: "National_Passport_Scan.jpg",
              fileSize: 524288,
              mimeType: "image/jpeg",
            },
          ],
        },
      },
    });

    console.log("Created sample Pending Shop & Application:", shop.name);
  }

  // 3. Seed an Approved Shop
  const approvedVendorEmail = "dalsan.groceries@example.com";
  let approvedVendor = await prisma.user.findUnique({ where: { email: approvedVendorEmail } });
  if (!approvedVendor) {
    approvedVendor = await prisma.user.create({
      data: {
        email: approvedVendorEmail,
        name: "Faadumo Maxamed",
        phone: "+252615998877",
        role: UserRole.ShopOwner,
        isActive: true,
      },
    });

    const approvedShop = await prisma.shop.create({
      data: {
        name: "Dalsan Organic Groceries",
        slug: "dalsan-organic-groceries",
        description: "Certified organic fruits, vegetables, and Somali farm dairy",
        status: ShopStatus.Approved,
        plan: ShopPlan.Premium,
        ownerId: approvedVendor.id,
        phone: "+252615998877",
        email: approvedVendorEmail,
        tradeLicense: "TL-MOG-9921",
        attemptCount: 1,
      },
    });

    await prisma.user.update({
      where: { id: approvedVendor.id },
      data: { shopId: approvedShop.id },
    });

    console.log("Created sample Approved Shop:", approvedShop.name);
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
