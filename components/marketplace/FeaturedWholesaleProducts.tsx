"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Check } from "lucide-react";

export type WholesaleProduct = {
  id: string;
  name: string;
  nameSo?: string;
  slug: string;
  price: number;
  oldPrice?: number | null;
  image: string;
  isSale?: boolean;
  hasQuickView?: boolean;
};

// 12 authentic products in the exact order of reference image
const WHOLESALE_PRODUCTS: WholesaleProduct[] = [
  // Row 1
  {
    id: "ws-1",
    name: "Cotton Hoodie",
    slug: "cotton-hoodie",
    price: 289.0,
    image: "/products/wholesale/24.jpg",
  },
  {
    id: "ws-2",
    name: "Hair Care Collection",
    slug: "hair-care-collection",
    price: 459.0,
    image: "/products/wholesale/22.jpg",
  },
  {
    id: "ws-3",
    name: "Body Lotion Set",
    slug: "body-lotion-set",
    price: 599.0,
    image: "/products/wholesale/20.jpg",
  },
  {
    id: "ws-4",
    name: "Hand Bag",
    slug: "hand-bag",
    price: 369.0,
    image: "/products/wholesale/18.jpg",
    hasQuickView: true,
  },
  {
    id: "ws-5",
    name: "Office Chair",
    slug: "office-chair",
    price: 299.0,
    image: "/products/wholesale/16.jpg",
  },
  {
    id: "ws-6",
    name: "Steel Dish Rack",
    slug: "steel-dish-rack",
    price: 225.0,
    image: "/products/wholesale/14.jpg",
  },
  // Row 2
  {
    id: "ws-7",
    name: "Crew Neck T-Shirt",
    slug: "crew-neck-t-shirt",
    price: 298.0,
    image: "/products/wholesale/23.jpg",
  },
  {
    id: "ws-8",
    name: "Cooker Set",
    slug: "cooker-set",
    price: 640.0,
    oldPrice: 689.0,
    image: "/products/wholesale/21.jpg",
    isSale: true,
  },
  {
    id: "ws-9",
    name: "Accessory Bag",
    slug: "accessory-bag",
    price: 350.0,
    image: "/products/wholesale/19.jpg",
  },
  {
    id: "ws-10",
    name: "Wooden Chair",
    slug: "wooden-chair",
    price: 589.0,
    image: "/products/wholesale/17.jpg",
  },
  {
    id: "ws-11",
    name: "Cordless Power Drill",
    slug: "cordless-power-drill-ws",
    price: 489.0,
    image: "/products/wholesale/15.jpg",
  },
  {
    id: "ws-12",
    name: "Cooker",
    slug: "pressure-cooker",
    price: 349.0,
    image: "/products/wholesale/13.jpg",
  },
];

export default function FeaturedWholesaleProducts() {
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  const handleAddToCart = (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();

    // Visual feedback
    setAddedItems((prev) => ({ ...prev, [productId]: true }));

    // Real cart storage interaction matching AuthHeader & checkout
    try {
      const stored = localStorage.getItem("anzaloti_checkout_items");
      let list = stored ? JSON.parse(stored) : [];
      const prod = WHOLESALE_PRODUCTS.find((p) => p.id === productId);
      const existing = list.find((i: any) => i.productVariantId === productId);

      if (existing) {
        existing.quantity += 1;
      } else if (prod) {
        list.push({
          productVariantId: prod.id,
          shopId: "shop_wholesale",
          shopName: "Verified Wholesale Hub",
          branchId: "branch_main",
          branchName: "Main Logistics Hub",
          productName: prod.name,
          productImage: prod.image,
          sku: `SKU-${prod.id.toUpperCase()}`,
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
      <div className="flex items-center justify-between">
        <h2
          id="featured-wholesale-heading"
          className="text-xl sm:text-2xl font-black text-[#171717] dark:text-white tracking-tight"
        >
          Featured Wholesale Products
        </h2>
        <Link
          href="/search"
          className="text-xs sm:text-sm font-bold text-[#2F4EFF] hover:underline"
        >
          View All Products
        </Link>
      </div>

      {/* 6-Column Grid matching brand.md approved colors: No blur overlays */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-3.5">
        {WHOLESALE_PRODUCTS.map((product) => {
          const isAdded = addedItems[product.id];

          return (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between items-center text-center rounded-xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] p-3 sm:p-3.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#2F4EFF]"
            >
              {/* Sale Badge in Warm Coral (#FE974A) from brand.md §3.1 */}
              {product.isSale && (
                <span className="absolute top-2.5 left-2.5 z-10 bg-[#FE974A] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                  Sale
                </span>
              )}

              {/* Quick View Eye Badge in Primary Blue (#2F4EFF) from brand.md */}
              {product.hasQuickView && (
                <div className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-[#2F4EFF] text-white flex items-center justify-center shadow-xs">
                  <Eye className="w-3.5 h-3.5" />
                </div>
              )}

              {/* Real Product Image: Zoomed Out, Object-Contain, Pure Studio Look */}
              <Link
                href={`/product/${product.slug}`}
                className="w-full flex flex-col items-center flex-1"
              >
                <div className="relative w-full h-32 sm:h-36 flex items-center justify-center mb-2 overflow-hidden bg-white dark:bg-[#1E1E1E] rounded-lg">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Product Title in Near Black (#171717) / White in Dark Mode */}
                <h3 className="w-full text-xs sm:text-[13px] font-semibold text-[#171717] dark:text-white line-clamp-1 group-hover:text-[#2F4EFF] transition-colors">
                  {product.name}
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
                    : "border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white hover:bg-[#2F4EFF] hover:text-white hover:border-[#2F4EFF]"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Added</span>
                  </>
                ) : (
                  <span>Add to cart</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
