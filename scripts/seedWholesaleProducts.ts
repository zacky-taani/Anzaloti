import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding 12 Featured Wholesale Products...");

  const shop = await prisma.shop.findFirst({ where: { slug: "bakaara-fresh" } });
  if (!shop) {
    console.error("Shop bakaara-fresh not found. Run `npm run seed` first.");
    return;
  }

  // Map categories
  const catFashion = await prisma.category.findUnique({ where: { slug: "fashion-clothing" } });
  const catBeauty = await prisma.category.findUnique({ where: { slug: "beauty-fragrance" } });
  const catHome = await prisma.category.findUnique({ where: { slug: "home-living" } });
  const catOffice = await prisma.category.findUnique({ where: { slug: "office-products" } });
  const catIndustrial = await prisma.category.findUnique({ where: { slug: "industrial" } });

  const products = [
    {
      nameEn: "Cotton Hoodie",
      nameSo: "Funaanad Suuf ah oo Koofiyad leh",
      slug: "cotton-hoodie",
      price: 289.0,
      oldPrice: null,
      image: "/products/wholesale/24.jpg",
      sku: "WS-HOODIE-001",
      category: catFashion?.id,
      descEn: "Premium heavyweight fleece cotton hoodie for wholesale bulk retail.",
      descSo: "Funaanad suuf tayo sare leh oo ku habboon jumlo ahaan.",
    },
    {
      nameEn: "Hair Care Collection",
      nameSo: "Xirmada Daryeelka Timaha",
      slug: "hair-care-collection",
      price: 459.0,
      oldPrice: null,
      image: "/products/wholesale/22.jpg",
      sku: "WS-HAIR-001",
      category: catBeauty?.id,
      descEn: "Organic salon-grade hair nourishing shampoo and conditioner collection.",
      descSo: "Xirmo saliid iyo shaambo dabiici ah oo daryeelka timaha ah.",
    },
    {
      nameEn: "Body Lotion Set",
      nameSo: "Xirmada Kareemka Jirka",
      slug: "body-lotion-set",
      price: 599.0,
      oldPrice: null,
      image: "/products/wholesale/20.jpg",
      sku: "WS-LOTION-001",
      category: catBeauty?.id,
      descEn: "Hydrating botanical body lotion set with vitamin E and shea butter.",
      descSo: "Kareemo qoyaan iyo nafaqo leh oo jirka loogu talagalay.",
    },
    {
      nameEn: "Hand Bag",
      nameSo: "Boorsada Gacanta ee Haweenka",
      slug: "hand-bag",
      price: 369.0,
      oldPrice: null,
      image: "/products/wholesale/18.jpg",
      sku: "WS-HANDBAG-001",
      category: catFashion?.id,
      descEn: "Elegant designer navy blue structured leather handbag.",
      descSo: "Boorso maqaar ah oo aad u qurux badan oo haweenka ah.",
    },
    {
      nameEn: "Office Chair",
      nameSo: "Kursiga Xafiiska ee Ergonomic",
      slug: "office-chair",
      price: 299.0,
      oldPrice: null,
      image: "/products/wholesale/16.jpg",
      sku: "WS-CHAIR-001",
      category: catOffice?.id,
      descEn: "High-back breathable mesh ergonomic swivel office chair.",
      descSo: "Kursi xafiis oo wareega oo leh dhabar raaxo leh.",
    },
    {
      nameEn: "Steel Dish Rack",
      nameSo: "Qalajiyaha Saxammada ee Birta",
      slug: "steel-dish-rack",
      price: 225.0,
      oldPrice: null,
      image: "/products/wholesale/14.jpg",
      sku: "WS-DISHRACK-001",
      category: catHome?.id,
      descEn: "Two-tier rust-proof stainless steel kitchen dish drying rack.",
      descSo: "Qalajiyaha weelka oo bir miriraysan ka samaysan.",
    },
    {
      nameEn: "Crew Neck T-Shirt",
      nameSo: "Funaanad Crew Neck ah",
      slug: "crew-neck-t-shirt",
      price: 298.0,
      oldPrice: null,
      image: "/products/wholesale/23.jpg",
      sku: "WS-TSHIRT-001",
      category: catFashion?.id,
      descEn: "Classic olive green 100% combed cotton crew neck wholesale pack.",
      descSo: "Funaanad suuf cagaaran ah oo tayo sare leh.",
    },
    {
      nameEn: "Cooker Set",
      nameSo: "Xirmada Dheryaha Karinta",
      slug: "cooker-set",
      price: 640.0,
      oldPrice: 689.0,
      image: "/products/wholesale/21.jpg",
      sku: "WS-COOKERSET-001",
      category: catHome?.id,
      descEn: "Complete heavy-bottom stainless steel pots and saucepans cookware set.",
      descSo: "Xirmo dheryo bir ah oo karinta casriga ah loogu talagalay.",
      isSale: true,
    },
    {
      nameEn: "Accessory Bag",
      nameSo: "Boorsada Qalabka Yaryar",
      slug: "accessory-bag",
      price: 350.0,
      oldPrice: null,
      image: "/products/wholesale/19.jpg",
      sku: "WS-ACCBAG-001",
      category: catFashion?.id,
      descEn: "Water-resistant tech and travel accessories organizer pouch.",
      descSo: "Boorso yar oo loogu talagalay alaabta yaryar iyo safarka.",
    },
    {
      nameEn: "Wooden Chair",
      nameSo: "Kursi Qoryo ah oo Naqshadaysan",
      slug: "wooden-chair",
      price: 589.0,
      oldPrice: null,
      image: "/products/wholesale/17.jpg",
      sku: "WS-WOODCHAIR-001",
      category: catHome?.id,
      descEn: "Solid walnut finish dining and lounge accent chair with cushioned seat.",
      descSo: "Kursi qoryo adag ka samaysan oo qurux badan.",
    },
    {
      nameEn: "Cordless Power Drill",
      nameSo: "Mashiinka Daloolinta ee Bilaa Xadhigga ah",
      slug: "cordless-power-drill-ws",
      price: 489.0,
      oldPrice: null,
      image: "/products/wholesale/15.jpg",
      sku: "WS-DRILL-001",
      category: catIndustrial?.id,
      descEn: "20V lithium-ion high-torque commercial cordless impact drill driver.",
      descSo: "Mashiin dalooliye oo xooggan oo baytari ku shaqeeya.",
    },
    {
      nameEn: "Cooker",
      nameSo: "Kariyaha Cadaadiska (Pressure Cooker)",
      slug: "pressure-cooker",
      price: 349.0,
      oldPrice: null,
      image: "/products/wholesale/13.jpg",
      sku: "WS-COOKER-001",
      category: catHome?.id,
      descEn: "Heavy-gauge aluminum rapid pressure cooker for commercial kitchens.",
      descSo: "Kariye cadaadis leh oo cuntada si degdeg ah u kariya.",
    },
  ];

  for (const item of products) {
    if (!item.category) continue;
    const existing = await prisma.product.findFirst({
      where: { shopId: shop.id, nameEn: item.nameEn },
    });

    if (existing) {
      console.log(`- Product exists: ${item.nameEn}`);
      continue;
    }

    const prod = await prisma.product.create({
      data: {
        shopId: shop.id,
        categoryId: item.category,
        nameEn: item.nameEn,
        nameSo: item.nameSo,
        slug: item.slug,
        descriptionEn: item.descEn,
        descriptionSo: item.descSo,
        status: "Approved",
        variants: {
          create: {
            sku: item.sku,
            price: item.price,
            compareAtPrice: item.oldPrice,
            isActive: true,
          },
        },
      },
    });

    await prisma.productImage.create({
      data: {
        productId: prod.id,
        fileUrl: item.image,
        isPrimary: true,
        sortOrder: 0,
      },
    });

    console.log(`✓ Created: ${item.nameEn} ($${item.price})`);
  }

  console.log("✅ All 12 wholesale products seeded successfully!");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

