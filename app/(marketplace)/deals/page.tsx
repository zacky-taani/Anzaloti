"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  Flame,
  Clock,
  ShoppingBag,
  ArrowRight,
  Store,
  Award,
  CheckCircle2,
} from "lucide-react";

interface DealItem {
  id: string;
  slug: string;
  nameEn: string;
  nameSo: string;
  category: string;
  originalPrice: number;
  dealPrice: number;
  discountPercent: number;
  image: string;
  shopName: string;
  endsInHours: number;
  badge: string;
}

const DEALS: DealItem[] = [
  {
    id: "deal_1",
    slug: "fresh-somali-bananas",
    nameEn: "Fresh Somali Bananas (Banaadir 1kg)",
    nameSo: "Muus Cusub Oo Soomaali Ah (1kg)",
    category: "Fresh Fruits",
    originalPrice: 3.0,
    dealPrice: 2.25,
    discountPercent: 25,
    image: "/categories/cat-4.png",
    shopName: "Bakaara Fresh Supermarket",
    endsInHours: 6,
    badge: "Flash Deal",
  },
  {
    id: "deal_2",
    slug: "somali-camel-milk",
    nameEn: "Somali Camel Milk (1L Pure Bottle)",
    nameSo: "Caano Geel Oo Saafi Ah (1L)",
    category: "Camel Milk & Dairy",
    originalPrice: 5.0,
    dealPrice: 3.99,
    discountPercent: 20,
    image: "/categories/cat-1.png",
    shopName: "Dalsan Organic Farm",
    endsInHours: 12,
    badge: "Best Seller",
  },
  {
    id: "deal_3",
    slug: "organic-sweet-papaya",
    nameEn: "Riverbank Organic Sweet Papaya (Each)",
    nameSo: "Babaay Macaan Oo Dabiici Ah",
    category: "Fresh Fruits",
    originalPrice: 4.0,
    dealPrice: 2.8,
    discountPercent: 30,
    image: "/categories/cat-2.png",
    shopName: "Bakaara Fresh Supermarket",
    endsInHours: 8,
    badge: "Hot Discount",
  },
  {
    id: "deal_4",
    slug: "spiced-tea-coffee",
    nameEn: "Somali Traditional Spiced Tea & Coffee",
    nameSo: "Shaah & Bun Soomaali Ah Oo Xawaash Leh",
    category: "Coffee & Tea",
    originalPrice: 6.5,
    dealPrice: 4.9,
    discountPercent: 25,
    image: "/categories/cat-10.png",
    shopName: "Dalsan Organic Farm",
    endsInHours: 18,
    badge: "Weekend Special",
  },
  {
    id: "deal_5",
    slug: "red-apple-box",
    nameEn: "Selected Crisp Red Apples Box (2kg)",
    nameSo: "Tufaax Cas Oo Dooro Ah (2kg)",
    category: "Fresh Fruits",
    originalPrice: 7.0,
    dealPrice: 5.25,
    discountPercent: 25,
    image: "/categories/cat-4.png",
    shopName: "Bakaara Fresh Supermarket",
    endsInHours: 4,
    badge: "Limited Stock",
  },
  {
    id: "deal_6",
    slug: "farm-fresh-strawberries",
    nameEn: "Sweet Garden Strawberries (500g Pack)",
    nameSo: "Faraawlo Macaan Oo Beeraha Ah",
    category: "Fresh Fruits",
    originalPrice: 4.5,
    dealPrice: 3.15,
    discountPercent: 30,
    image: "/categories/cat-7.png",
    shopName: "Dalsan Organic Farm",
    endsInHours: 9,
    badge: "Flash Deal",
  },
];

export default function DealsPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [activeCategory, setActiveCategory] = useState("All");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [deals, setDeals] = useState<DealItem[]>(DEALS);

  useEffect(() => {
    fetch("/api/marketplace/products?limit=20")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const discountProducts = data.products.map((p: any, idx: number) => {
            const v = p.variants?.[0] || {};
            const original = v.compareAtPrice || (v.price ? v.price * 1.25 : 3.0);
            const deal = v.price || 2.5;
            const discount = Math.max(10, Math.round(((original - deal) / original) * 100));
            return {
              id: p.id,
              slug: p.slug,
              nameEn: p.nameEn,
              nameSo: p.nameSo || p.nameEn,
              category: p.category?.nameEn || "Fresh Groceries",
              originalPrice: original,
              dealPrice: deal,
              discountPercent: discount,
              image: p.primaryImage || p.images?.[0]?.fileUrl || `/categories/cat-${(idx % 10) + 1}.png`,
              shopName: p.shop?.name || "Bakaara Fresh Supermarket",
              endsInHours: 4 + (idx % 14),
              badge: idx % 2 === 0 ? "Flash Deal" : "Special Offer",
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
      const existing = list.find((i: any) => i.productVariantId === deal.id || i.productName === deal.nameEn);
      if (existing) {
        existing.quantity += 1;
      } else {
        list.push({
          productVariantId: deal.id,
          shopId: "shop_general",
          shopName: deal.shopName,
          branchId: "branch_main",
          branchName: "Main Branch",
          productName: lang === "en" ? deal.nameEn : deal.nameSo,
          productImage: deal.image,
          sku: `SKU-${deal.id.toUpperCase()}`,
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

  const categories = ["All", "Fresh Fruits", "Camel Milk & Dairy", "Coffee & Tea"];
  const filteredDeals =
    activeCategory === "All" ? deals : deals.filter((d) => d.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Hero Header */}
        <div className="bg-gradient-to-r from-[#2F4EFF] to-[#34BF87] rounded-3xl p-8 sm:p-12 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Award className="w-4 h-4 text-amber-300" />
              <span>{lang === "en" ? "Daily Marketplace Flash Deals" : "Qiimo Dhimisyada Maalinlaha Ah"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {lang === "en" ? "Save Big On Fresh Groceries" : "Kaydso Lacag Badan Raashinkaaga"}
            </h1>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
              {lang === "en"
                ? "Enjoy up to 30% off on fresh produce, pure camel milk, and daily essentials from verified Somali shops."
                : "Ka faa'iideyso qiimo dhimis ilaa 30% ah oo ku saabsan khudaarta iyo caanaha dukaamada la xaqiijiyay."}
            </p>
          </div>
          <div className="absolute right-4 -bottom-10 opacity-15 pointer-events-none text-[160px] font-black select-none">
            %
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => {
            const displayLabel =
              cat === "All"
                ? lang === "en" ? "All" : "Dhammaan"
                : cat === "Fresh Fruits"
                ? lang === "en" ? "Fresh Fruits" : "Khudaar Cusub"
                : cat === "Camel Milk & Dairy"
                ? lang === "en" ? "Camel Milk & Dairy" : "Caano Geel & Caano"
                : cat === "Coffee & Tea"
                ? lang === "en" ? "Coffee & Tea" : "Bun & Shaah"
                : cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap shadow-xs ${
                  activeCategory === cat
                    ? "bg-[#2F4EFF] text-white shadow-md shadow-[#2F4EFF]/20"
                    : "bg-white text-[#6B7280] border border-[#CCCBD0] hover:text-[#171717]"
                }`}
              >
                {displayLabel}
              </button>
            );
          })}
        </div>

        {/* Deals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDeals.map((deal) => (
            <div
              key={deal.id}
              className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Top Badge & Discount Pill */}
              <div className="flex items-center justify-between mb-4">
                <span className="bg-[#FE974A] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{deal.badge}</span>
                </span>
                <span className="bg-rose-100 text-rose-700 text-xs font-black px-2.5 py-1 rounded-lg">
                  -{deal.discountPercent}%
                </span>
              </div>

              {/* Image */}
              <div className="h-44 bg-[#F9FAF8] rounded-2xl p-4 flex items-center justify-center overflow-hidden mb-4">
                <Image
                  src={deal.image}
                  alt={deal.nameEn}
                  width={320}
                  height={176}
                  className="max-h-full object-contain group-hover:scale-110 transition duration-300"
                />
              </div>

              {/* Content */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                  <Store className="w-3.5 h-3.5 text-[#2F4EFF]" />
                  <span className="font-semibold truncate">{deal.shopName}</span>
                </div>

                <Link
                  href={`/product/${deal.slug}`}
                  className="font-bold text-base text-[#171717] hover:text-[#2F4EFF] transition line-clamp-1 block"
                >
                  {lang === "en" ? deal.nameEn : deal.nameSo}
                </Link>

                {/* Price */}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#2F4EFF]">
                    ${deal.dealPrice.toFixed(2)}
                  </span>
                  <span className="text-sm line-through text-[#6B7280]">
                    ${deal.originalPrice.toFixed(2)}
                  </span>
                </div>

                {/* Countdown Timer */}
                <div className="flex items-center gap-1.5 text-xs text-[#FE974A] font-bold bg-amber-50 px-3 py-1.5 rounded-xl">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {lang === "en"
                      ? `Ends in ~${deal.endsInHours} hours`
                      : `Wuxuu dhacayaa ~${deal.endsInHours} saac`}
                  </span>
                </div>

                {/* Action CTA */}
                <button
                  onClick={() => addToCart(deal)}
                  className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-xs ${
                    addedId === deal.id
                      ? "bg-emerald-600 text-white"
                      : "bg-[#2F4EFF] hover:bg-[#253ecb] text-white shadow-md shadow-[#2F4EFF]/20"
                  }`}
                >
                  {addedId === deal.id ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === "en" ? "Added to Cart!" : "Waa lagu daray!"}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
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
