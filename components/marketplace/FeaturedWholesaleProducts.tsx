"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Check } from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

export type WholesaleProduct = {
  id: string;
  variantId: string;
  shopId: string;
  branchId: string;
  name: string;
  nameSo?: string;
  slug: string;
  price: number;
  oldPrice?: number | null;
  image: string;
  isSale?: boolean;
  hasQuickView?: boolean;
};

// 12 authentic products with real MongoDB ObjectIds and variants
const WHOLESALE_PRODUCTS: WholesaleProduct[] = [
  // Row 1
  {
    id: "6af07f6358db691d37edc9b3",
    variantId: "6af07f6358db691d37edc9b4",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Cotton Hoodie",
    slug: "cotton-hoodie",
    price: 289.0,
    image: "/products/wholesale/24.jpg",
  },
  {
    id: "6af07f6358db691d37edc9b6",
    variantId: "6af07f6358db691d37edc9b7",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Hair Care Collection",
    slug: "hair-care-collection",
    price: 459.0,
    image: "/products/wholesale/22.jpg",
  },
  {
    id: "6af07f6358db691d37edc9b9",
    variantId: "6af07f6358db691d37edc9ba",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Body Lotion Set",
    slug: "body-lotion-set",
    price: 599.0,
    image: "/products/wholesale/20.jpg",
  },
  {
    id: "6af07f6358db691d37edc9bc",
    variantId: "6af07f6358db691d37edc9bd",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Hand Bag",
    slug: "hand-bag",
    price: 369.0,
    image: "/products/wholesale/18.jpg",
    hasQuickView: true,
  },
  {
    id: "6af07f6358db691d37edc9bf",
    variantId: "6af07f6358db691d37edc9c0",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Office Chair",
    slug: "office-chair",
    price: 299.0,
    image: "/products/wholesale/16.jpg",
  },
  {
    id: "6af07f6458db691d37edc9c2",
    variantId: "6af07f6458db691d37edc9c3",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Steel Dish Rack",
    slug: "steel-dish-rack",
    price: 225.0,
    image: "/products/wholesale/14.jpg",
  },
  // Row 2
  {
    id: "6af07f6458db691d37edc9c5",
    variantId: "6af07f6458db691d37edc9c6",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Crew Neck T-Shirt",
    slug: "crew-neck-t-shirt",
    price: 298.0,
    image: "/products/wholesale/23.jpg",
  },
  {
    id: "6af07f6558db691d37edc9c8",
    variantId: "6af07f6558db691d37edc9c9",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Cooker Set",
    slug: "cooker-set",
    price: 640.0,
    oldPrice: 689.0,
    image: "/products/wholesale/21.jpg",
    isSale: true,
  },
  {
    id: "6af07f6558db691d37edc9cb",
    variantId: "6af07f6558db691d37edc9cc",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Accessory Bag",
    slug: "accessory-bag",
    price: 350.0,
    image: "/products/wholesale/19.jpg",
  },
  {
    id: "6af07f6558db691d37edc9ce",
    variantId: "6af07f6558db691d37edc9cf",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Wooden Chair",
    slug: "wooden-chair",
    price: 589.0,
    image: "/products/wholesale/17.jpg",
  },
  {
    id: "6af0785b412cc6513200f989",
    variantId: "6af0785b412cc6513200f98a",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Cordless Power Drill",
    slug: "cordless-power-drill-ws",
    price: 489.0,
    image: "/products/wholesale/15.jpg",
  },
  {
    id: "6af07f6558db691d37edc9d1",
    variantId: "6af07f6558db691d37edc9d2",
    shopId: "6af07859412cc6513200f975",
    branchId: "6af0785a412cc6513200f976",
    name: "Cooker",
    slug: "pressure-cooker",
    price: 349.0,
    image: "/products/wholesale/13.jpg",
  },
];

export default function FeaturedWholesaleProducts() {
  const lang = useLanguageStore((state) => state.lang);
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const [products, setProducts] = useState<WholesaleProduct[]>([]);

  useEffect(() => {
    fetch("/api/marketplace/products?limit=12")
      .then((res) => res.json())
      .then((data) => {
        if (!data.success || !Array.isArray(data.products)) return;
        const mapped = data.products
          .filter((product: any) => product.defaultVariantId && product.defaultBranchId && product.shopId)
          .map((product: any) => ({
            id: product.id,
            variantId: product.defaultVariantId,
            shopId: product.shopId,
            branchId: product.defaultBranchId,
            name: product.nameEn,
            nameSo: product.nameSo,
            slug: product.slug,
            price: product.minPrice || product.variants?.[0]?.price || 0,
            oldPrice: product.variants?.[0]?.compareAtPrice || null,
            image: product.primaryImage || product.images?.[0]?.fileUrl || "/placeholder-product.png",
          }));
        setProducts(mapped);
      })
      .catch(() => {});
  }, []);

  const handleAddToCart = (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();

    // Visual feedback
    setAddedItems((prev) => ({ ...prev, [productId]: true }));

    // Real cart storage interaction matching AuthHeader & checkout
    try {
      const stored = localStorage.getItem("anzaloti_checkout_items");
      let list = stored ? JSON.parse(stored) : [];
      const prod = products.find((p) => p.id === productId);
      if (!prod) return;

      const existing = list.find((i: any) => i.productVariantId === prod.variantId);

      if (existing) {
        existing.quantity += 1;
      } else {
        list.push({
          productVariantId: prod.variantId,
          shopId: prod.shopId,
          shopName: "Verified Merchant",
          branchId: prod.branchId,
          branchName: "Main Branch",
          productName: prod.name,
          productImage: prod.image,
          sku: `SKU-${prod.id.slice(-6).toUpperCase()}`,
          quantity: 1,
          unitPrice: prod.price,
          deliveryMethod: "Anzaloti-Delivery",
        });
      }

      localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
      window.dispatchEvent(new Event("anzaloti-cart-updated"));
    } catch (_) {}

    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [productId]: false }));
    }, 1800);
  };

  return (
    <section className="w-full space-y-4" aria-labelledby="featured-wholesale-heading">
      {/* Section Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="featured-wholesale-heading"
          className="text-xl sm:text-2xl font-black text-[#171717] dark:text-white tracking-tight"
        >
          {lang === "en" ? "Featured Wholesale Products" : "Badeecooyinka Jumladaha ee Caanka Ah"}
        </h2>
        <Link
          href="/search"
          className="text-xs sm:text-sm font-bold text-[#03045E] hover:underline"
        >
          {lang === "en" ? "View All Products" : "Eeg Dhammaan"}
        </Link>
      </div>

      {/* 6-Column Grid matching brand.md approved colors: No blur overlays */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-3.5">
        {products.map((product) => {
          const isAdded = addedItems[product.id];

          return (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between items-center text-center rounded-xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] p-3 sm:p-3.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#03045E]"
            >
              {/* Sale Badge in Warm Coral (#FE974A) from brand.md §3.1 */}
              {product.isSale && (
                <span className="absolute top-2.5 left-2.5 z-10 bg-[#FE974A] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                  {lang === "en" ? "Sale" : "Dhimis"}
                </span>
              )}

              {/* Quick View Eye Badge in Primary Blue (#03045E) from brand.md */}
              {product.hasQuickView && (
                <div className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-[#03045E] text-white flex items-center justify-center shadow-xs">
                  <Eye aria-hidden="true" className="w-[16px] h-[16px]" />
                </div>
              )}

              {/* Real Product Image: Zoomed Out, Object-Contain, Pure Studio Look */}
              <Link
                href={`/product/${product.slug || product.id}`}
                className="w-full flex flex-col items-center flex-1"
              >
                <div className="media-frame relative w-full aspect-square mb-2 overflow-hidden rounded-lg">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Product Title in Near Black (#171717) / White in Dark Mode */}
                <h3 className="w-full text-xs sm:text-[13px] font-semibold text-[#171717] dark:text-white line-clamp-1 group-hover:text-[#03045E] transition-colors">
                  {lang === "so" && product.nameSo ? product.nameSo : product.name}
                </h3>

                {/* Price Display */}
                <div className="mt-1 text-xs sm:text-sm font-semibold text-[#171717] dark:text-white">
                  {product.oldPrice && (
                    <span className="line-through text-[11px] text-[#6B7280] mr-1.5 font-normal">
                      ${product.oldPrice.toFixed(2)}
                    </span>
                  )}
                  <span>${product.price.toFixed(2)}</span>
                </div>
              </Link>

              {/* Add to Cart Button in brand tokens */}
              <button
                type="button"
                onClick={(e) => handleAddToCart(e, product.id)}
                className={`mt-2.5 px-3 py-1 sm:px-4 sm:py-1.5 border rounded-md text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 w-full max-w-[110px] ${
                  isAdded
                    ? "bg-[#34BF87] text-white border-[#34BF87]"
                    : "border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white hover:bg-[#03045E] hover:text-white hover:border-[#03045E]"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check aria-hidden="true" className="w-[16px] h-[16px]" />
                    <span>{lang === "en" ? "Added" : "Waa Lagu Daray"}</span>
                  </>
                ) : (
                  <span>{lang === "en" ? "Add to cart" : "Ku dar"}</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
