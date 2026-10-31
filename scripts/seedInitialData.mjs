// scripts/seedInitialData.mjs
// Production seed script for Anzaloti Platform (Phase 15.6)
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  console.log("🌱 Starting Anzaloti production seed...");

  // 1. Seed Platform System Admin
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@anzaloti.com";
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Anzaloti Platform Administrator",
        phone: "+252610000001",
        role: "SystemAdmin",
        isActive: true,
      },
    });
    console.log("✓ Created System Admin:", admin.email);
  } else {
    await prisma.user.update({
      where: { id: admin.id },
      data: { role: "SystemAdmin", isActive: true },
    });
    console.log("✓ Verified System Admin:", admin.email);
  }

  // 2. Seed Default Bilingual Categories
  const categoriesData = [
    {
      nameEn: "Fresh Groceries & Produce",
      nameSo: "Cunto & Khudaar Cusub",
      slug: "groceries-produce",
      requiresBatchExpiry: true,
      attributes: [
        { key: "organic", labelEn: "Certified Organic", labelSo: "Dabiici ah", type: "boolean", required: false, options: [] },
        { key: "origin", labelEn: "Origin Region", labelSo: "Gobolka laga keenay", type: "text", required: false, options: [] },
      ],
    },
    {
      nameEn: "Electronics & Mobile",
      nameSo: "Qalabka Elektaroonigga & Taleefannada",
      slug: "electronics-mobile",
      requiresBatchExpiry: false,
      attributes: [
        { key: "brand", labelEn: "Brand", labelSo: "Nooca/Shirkadda", type: "text", required: true, options: [] },
        { key: "warranty_months", labelEn: "Warranty (Months)", labelSo: "Dammaanadda (Bilo)", type: "number", required: false, options: [] },
        { key: "storage", labelEn: "Internal Storage", labelSo: "Keydka", type: "select", required: false, options: ["64GB", "128GB", "256GB", "512GB", "1TB"] },
      ],
    },
    {
      nameEn: "Fashion & Clothing",
      nameSo: "Dharka & Moodada",
      slug: "fashion-clothing",
      requiresBatchExpiry: false,
      attributes: [
        { key: "gender", labelEn: "Department", labelSo: "Qaybta", type: "select", required: true, options: ["Men", "Women", "Kids", "Unisex"] },
        { key: "size", labelEn: "Size", labelSo: "Cabbirka", type: "select", required: true, options: ["XS", "S", "M", "L", "XL", "XXL"] },
        { key: "color", labelEn: "Color", labelSo: "Midabka", type: "text", required: true, options: [] },
      ],
    },
    {
      nameEn: "Health, Beauty & Fragrance",
      nameSo: "Caafimaadka, Quruxda & Uunsi",
      slug: "beauty-fragrance",
      requiresBatchExpiry: true,
      attributes: [
        { key: "volume_ml", labelEn: "Volume (ml)", labelSo: "Miisaanka (ml)", type: "number", required: false, options: [] },
        { key: "scent", labelEn: "Fragrance Notes", labelSo: "Nooca Carfta", type: "text", required: false, options: [] },
      ],
    },
    {
      nameEn: "Home, Kitchen & Living",
      nameSo: "Guryaha & Maacuunta",
      slug: "home-living",
      requiresBatchExpiry: false,
      attributes: [
        { key: "material", labelEn: "Material", labelSo: "Madooyinka", type: "text", required: false, options: [] },
      ],
    },
  ];

  for (const cat of categoriesData) {
    const existing = await prisma.category.findUnique({ where: { slug: cat.slug } });
    if (!existing) {
      await prisma.category.create({
        data: {
          nameEn: cat.nameEn,
          nameSo: cat.nameSo,
          slug: cat.slug,
          requiresBatchExpiry: cat.requiresBatchExpiry,
          attributes: {
            create: cat.attributes,
          },
        },
      });
      console.log(`✓ Created Category: ${cat.nameEn} (${cat.nameSo})`);
    } else {
      console.log(`✓ Existing Category: ${cat.nameEn}`);
    }
  }

  // 3. Seed Verified Staging Merchant
  const vendorEmail = "vendor@bakaara-market.com";
  let vendor = await prisma.user.findUnique({ where: { email: vendorEmail } });
  if (!vendor) {
    vendor = await prisma.user.create({
      data: {
        email: vendorEmail,
        name: "Cabdiwali Cali Nuur",
        phone: "+252615112233",
        role: "ShopOwner",
        isActive: true,
      },
    });
  }

  let shop = await prisma.shop.findFirst({ where: { slug: "bakaara-fresh" } });
  if (!shop) {
    shop = await prisma.shop.create({
      data: {
        name: "Bakaara Fresh Supermarket",
        slug: "bakaara-fresh",
        description: "Fresh Somali farm produce, camel milk, and quality pantry essentials.",
        status: "Approved",
        plan: "Standard",
        ownerId: vendor.id,
        phone: "+252615112233",
        email: vendorEmail,
        tradeLicense: "TL-MOG-2026-0042",
        attemptCount: 1,
        approvedAt: new Date(),
      },
    });

    await prisma.user.update({
      where: { id: vendor.id },
      data: { shopId: shop.id },
    });

    // Create Main Branch in Mogadishu
    await prisma.branch.create({
      data: {
        shopId: shop.id,
        name: "Bakaara Main Branch",
        branchCode: "BAKAAR-BR01",
        address: "Wadada 1aad, Suuqa Bakaaraha",
        city: "Mogadishu",
        district: "Hawl Wadaag",
        phone: "+252615112233",
        gpsLat: 2.0469,
        gpsLng: 45.3182,
        isMain: true,
      },
    });
    console.log("✓ Created Verified Vendor & Main Branch: Bakaara Fresh");
  }

  // 4. Seed Verified Courier
  const courierEmail = "courier@anzaloti.com";
  let courierUser = await prisma.user.findUnique({ where: { email: courierEmail } });
  if (!courierUser) {
    courierUser = await prisma.user.create({
      data: {
        email: courierEmail,
        name: "Maxamed Yuusuf",
        phone: "+252615998877",
        role: "Courier",
        isActive: true,
      },
    });
  }

  let courier = await prisma.courier.findUnique({ where: { userId: courierUser.id } });
  if (!courier) {
    await prisma.courier.create({
      data: {
        userId: courierUser.id,
        vehicleClass: "Motorcycle",
        licenseNumber: "DL-SOM-9921",
        vehiclePlate: "MOG-4912",
        mobileMoneyProvider: "EVC_PLUS",
        mobileMoneyPhone: "+252615998877",
        mobileMoneyVerified: true,
        backgroundCheckStatus: "Passed",
        isApproved: true,
        kycStatus: "Approved",
        status: "Online",
        tier: "Active",
        currentLat: 2.0469,
        currentLng: 45.3182,
      },
    });
    console.log("✓ Created Online Courier: Maxamed Yuusuf");
  }

  console.log("✅ Anzaloti production seed completed successfully!");
}

seed()
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
