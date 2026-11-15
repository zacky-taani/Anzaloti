import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const cats = await prisma.category.findMany({
    include: {
      _count: { select: { products: true } }
    }
  });
  console.log('Categories count in database:', cats.length);
  cats.forEach(c => console.log('-', c.id, c.nameEn, '(' + c.nameSo + ')', 'slug:', c.slug, 'products:', c._count.products));

  const prods = await prisma.product.findMany({
    include: {
      category: true,
      images: true,
      variants: true,
    }
  });
  console.log('Products count in database:', prods.length);
  prods.forEach(p => console.log('Product:', p.nameEn, 'Category:', p.category?.nameEn, 'images:', p.images.map(i => i.fileUrl)));
}

main().catch(console.error).finally(() => prisma.$disconnect());

