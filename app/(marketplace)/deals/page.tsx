"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Tag,
  ShoppingCart,
  Store,
} from "lucide-react";

interface DealItem {
  id: string;
  slug: string;
  variantId: string;
  shopId: string;
  branchId: string;
  nameEn: string;
  nameSo: string;
  category: string;
  originalPrice: number;
  dealPrice: number;
  discountPercent: number;
  image: string;
  shopName: string;
  badge: string;
}

export default function DealsPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [activeCategory, setActiveCategory] = useState("All");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [deals, setDeals] = useState<DealItem[]>([]);

  useEffect(() => {
    fetch("/api/marketplace/products?limit=20")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products)) {
          const discountProducts = data.products
            .filter((p: any) => p.defaultVariantId && p.defaultBranchId && p.shopId)
            .map((p: any) => {
            const v = p.variants?.[0] || {};
            const deal = v.price || p.minPrice || 0;
            const original = v.compareAtPrice || deal;
            const discount = original > deal ? Math.round(((original - deal) / original) * 100) : 0;
            return {
              id: p.id,
              slug: p.slug || p.id,
              variantId: p.defaultVariantId,
              shopId: p.shopId,
              branchId: p.defaultBranchId,
              nameEn: p.nameEn,
              nameSo: p.nameSo || p.nameEn,
              category: p.category?.nameEn || "",
              originalPrice: original,
              dealPrice: deal,
              discountPercent: discount,
              image: p.primaryImage || p.images?.[0]?.fileUrl || "/placeholder-product.png",
              shopName: p.shop?.name || "Verified Merchant",
              badge: discount > 0 ? `${discount}% off` : "Catalog Price",
            };
          });
          if (discountProducts.length > 0) {
            setDeals(discountProducts);
          }
        }
      })
      .catch(() => {});
  }, []);

  function addToCart(deal: DealItem) {
    try {
      const stored = localStorage.getItem("anzaloti_checkout_items");
      let list = stored ? JSON.parse(stored) : [];
      const existing = list.find((i: any) => i.productVariantId === deal.variantId);
      if (existing) {
        existing.quantity += 1;
      } else {
        list.push({
          productVariantId: deal.variantId,
          shopId: deal.shopId,
          shopName: deal.shopName,
          branchId: deal.branchId,
          branchName: "Main Branch",
          productName: lang === "en" ? deal.nameEn : deal.nameSo,
          productImage: deal.image,
          sku: deal.slug,
          quantity: 1,
          unitPrice: deal.dealPrice,
          deliveryMethod: "Anzaloti-Delivery",
        });
      }
      localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
      window.dispatchEvent(new Event("anzaloti-cart-updated"));

      setAddedId(deal.id);
      setTimeout(() => setAddedId(null), 2500);
    } catch {}
  }

  const categoryOptions = [
    { key: "All", en: "All Deals", so: "Dhammaan Qiimo Dhimisyada" },
    { key: "Electronics & Mobiles", en: "Electronics & Mobiles", so: "Elektaroonig & Taleefanno" },
    { key: "Fashion & Apparel", en: "Fashion & Somali Wear", so: "Dharka & Hidaha" },
    { key: "Camel Milk & Dairy", en: "Camel Milk & Dairy", so: "Caano Geel & Caano" },
    { key: "Coffee, Tea & Spices", en: "Coffee, Tea & Spices", so: "Bun, Shaah & Xawaash" },
    { key: "Bakery & Snacks", en: "Bakery & Snacks", so: "Rooti & Cunto Fudud" },
    { key: "Fresh Produce & Fruits", en: "Fresh Produce & Fruits", so: "Khudaar & Miraha" },
    { key: "Beauty & Perfumes", en: "Beauty & Perfumes", so: "Cadarrada & Uunsi" },
    { key: "Health & Wellness", en: "Health & Wellness", so: "Caafimaad & Dabiici" },
  ];

  const filteredDeals =
    activeCategory === "All" ? deals : deals.filter((d) => d.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-black text-[#171717] dark:text-[#FFFFFF] font-sans transition-colors duration-200">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Hero Header */}
        <div className="bg-[#03045E] rounded-3xl p-8 sm:p-12 text-white shadow-sm relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {lang === "en" ? "Exclusive Marketplace Deals" : "Qiimo Dhimis Gaar Ah Oo Suuqa"}
            </h1>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
              {lang === "en"
                ? "Browse current catalog prices from verified merchants, including items with a listed compare-at discount."
                : "Eeg qiimaha hadda ee dukaamada la hubiyay, oo ay ku jiraan alaabta leh qiimo dhimis la diiwaangeliyay."}
            </p>
          </div>
          <div className="absolute right-4 -bottom-10 opacity-15 pointer-events-none text-[160px] font-black select-none">
            %
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categoryOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setActiveCategory(opt.key)}
              className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap shadow-xs ${
                activeCategory === opt.key
                  ? "bg-[#03045E] text-white shadow-md shadow-[#03045E]/30"
                  : "bg-white dark:bg-[#242424] text-[#6B7280] dark:text-[#9A9FA5] border border-[#CCCBD0] dark:border-[#3D3D3D] hover:text-[#171717] dark:hover:text-white"
              }`}
            >
              {lang === "en" ? opt.en : opt.so}
            </button>
          ))}
        </div>

        {/* Deals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDeals.map((deal) => (
            <div
              key={deal.id}
              className="bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] p-6 shadow-xs hover:shadow-xl hover:border-[#03045E] dark:hover:border-[#E1EAFF] transition duration-300 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Top Badge & Discount Pill */}
              <div className="flex items-center justify-between mb-4">
                <span className="bg-[#FE974A] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1">
                  <Tag aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>{deal.badge}</span>
                </span>
                {deal.discountPercent > 0 && (
                  <span className="bg-[#EFF4FF] text-[#03045E] text-xs font-black px-2.5 py-1 rounded-lg">
                    -{deal.discountPercent}%
                  </span>
                )}
              </div>

              {/* Real Product Image Thumbnail */}
              <div className="media-frame relative w-full h-48 rounded-2xl overflow-hidden mb-4 border border-[#CCCBD0]/30 dark:border-[#3D3D3D]">
                <Image
                  src={deal.image}
                  alt={deal.nameEn}
                  fill
                  unoptimized={true}
                  loading="eager"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-108 transition duration-500 ease-out"
                />
                <span className="absolute bottom-2.5 left-2.5 bg-[#171717]/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {deal.category}
                </span>
              </div>

              {/* Content */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#9A9FA5]">
                  <Store aria-hidden="true" className="w-[16px] h-[16px] text-[#03045E] dark:text-[#E1EAFF] shrink-0" />
                  <span className="font-semibold truncate">{deal.shopName}</span>
                </div>

                <Link
                  href={`/product/${deal.slug || deal.id}`}
                  className="font-bold text-base text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] transition line-clamp-1 block"
                >
                  {lang === "en" ? deal.nameEn : deal.nameSo}
                </Link>

                {/* Price */}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#03045E] dark:text-[#E1EAFF]">
                    ${deal.dealPrice.toFixed(2)}
                  </span>
                  <span className="text-sm line-through text-[#6B7280] dark:text-[#9A9FA5]">
                    ${deal.originalPrice.toFixed(2)}
                  </span>
                </div>

                {/* Action CTA */}
                <button
                  onClick={() => addToCart(deal)}
                  className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-xs ${
                    addedId === deal.id
                      ? "bg-[#34BF87] text-white"
                      : "bg-[#03045E] hover:bg-[#020344] text-white shadow-md shadow-[#03045E]/20"
                  }`}
                >
                  {addedId === deal.id ? (
                    <>
                      <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px]" />
                      <span>{lang === "en" ? "Added to Cart!" : "Waa lagu daray!"}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart aria-hidden="true" className="w-[16px] h-[16px]" />
                      <span>{lang === "en" ? "Claim This Deal" : "Iibso Qiimo Dhimistan"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
