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
  Sparkles,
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
    slug: "flagship-5g-smartphone",
    nameEn: "Flagship 5G Smartphone (256GB Dual SIM, AMOLED)",
    nameSo: "Taleefan Casri Ah 5G (256GB Dual SIM, AMOLED)",
    category: "Electronics & Mobiles",
    originalPrice: 420.0,
    dealPrice: 315.0,
    discountPercent: 25,
    image: "/deals/deal-phone.jpg",
    shopName: "Vienna Grand Superstore & Artisan Bakery",
    endsInHours: 6,
    badge: "Mega Tech Deal",
  },
  {
    id: "deal_2",
    slug: "pure-somali-camel-milk",
    nameEn: "Pure Fresh Somali Camel Milk (1L Glass Bottle)",
    nameSo: "Caano Geel Oo Saafi Ah (1L Dhalo Quraarad Ah)",
    category: "Camel Milk & Dairy",
    originalPrice: 5.0,
    dealPrice: 3.75,
    discountPercent: 25,
    image: "/categories/cat-dairy.jpg",
    shopName: "Dalsan Organic Farm",
    endsInHours: 12,
    badge: "Best Seller",
  },
  {
    id: "deal_3",
    slug: "luxury-somali-dirac-set",
    nameEn: "Luxury Somali Dirac, Gorgorad & Shaash Silk Set",
    nameSo: "Dirac Qurux Badan Oo Xariir Ah, Gorgorad & Shaash",
    category: "Fashion & Apparel",
    originalPrice: 85.0,
    dealPrice: 59.5,
    discountPercent: 30,
    image: "/categories/ref-cat-3.jpg",
    shopName: "Hargeisa Central Plaza & Spice Souq",
    endsInHours: 8,
    badge: "Hot Discount",
  },
  {
    id: "deal_4",
    slug: "wireless-studio-headphones",
    nameEn: "Wireless Over-Ear Studio Headphones (Hi-Res Audio)",
    nameSo: "Samaacadaha Wireless-ka Oo Cod Sare Leh",
    category: "Electronics & Mobiles",
    originalPrice: 75.0,
    dealPrice: 48.75,
    discountPercent: 35,
    image: "/categories/ref-cat-1.jpg",
    shopName: "Bakaara Fresh Supermarket",
    endsInHours: 5,
    badge: "Flash Deal",
  },
  {
    id: "deal_5",
    slug: "somali-spiced-tea-coffee",
    nameEn: "Somali Spiced Cardamom Tea & Roasted Coffee (500g)",
    nameSo: "Shaah Xawaashaysan & Bun Duban Oo Soomaali Ah (500g)",
    category: "Coffee, Tea & Spices",
    originalPrice: 8.5,
    dealPrice: 5.95,
    discountPercent: 30,
    image: "/categories/cat-spices.jpg",
    shopName: "Dalsan Organic Farm",
    endsInHours: 18,
    badge: "Weekend Special",
  },
  {
    id: "deal_6",
    slug: "fresh-bananas-mangoes-basket",
    nameEn: "Fresh Shabeelle Sweet Bananas & Mangoes Basket (3kg)",
    nameSo: "Dambiil Muus & Cambe Shabeelle Ah Oo Macaan (3kg)",
    category: "Fresh Produce & Fruits",
    originalPrice: 6.0,
    dealPrice: 4.2,
    discountPercent: 30,
    image: "/categories/cat-fruits.jpg",
    shopName: "Wadajir Fruits & Greens",
    endsInHours: 4,
    badge: "Limited Stock",
  },
  {
    id: "deal_7",
    slug: "royal-oud-maydi-uunsi",
    nameEn: "Royal Arabian Oud Perfume & Somali Maydi Uunsi",
    nameSo: "Cadarka Oodka Boqortooyada & Uunsi Maydi Ah",
    category: "Beauty & Perfumes",
    originalPrice: 65.0,
    dealPrice: 45.5,
    discountPercent: 30,
    image: "/categories/ref-cat-4.jpg",
    shopName: "Catalonia Plaza & Mediterranean Market",
    endsInHours: 14,
    badge: "Special Offer",
  },
  {
    id: "deal_8",
    slug: "artisan-bread-sambusa-box",
    nameEn: "Artisan Oven Sourdough & Golden Somali Sambusa Box (12pcs)",
    nameSo: "Rooti Cusub & Sanduuq Sambusa Kulul (12 xabbo)",
    category: "Bakery & Snacks",
    originalPrice: 12.0,
    dealPrice: 8.4,
    discountPercent: 30,
    image: "/categories/cat-bakery.jpg",
    shopName: "Vienna Grand Superstore & Artisan Bakery",
    endsInHours: 7,
    badge: "Hot Deal",
  },
  {
    id: "deal_9",
    slug: "pure-sidr-honey-vitamins",
    nameEn: "Pure Somali Sidr Honey & Multi-Vitamin Wellness Pack",
    nameSo: "Malab Saafi Ah Oo Geedka Xabaalaha & Fitamiinno Dabiici Ah",
    category: "Health & Wellness",
    originalPrice: 38.0,
    dealPrice: 26.6,
    discountPercent: 30,
    image: "/categories/cat-health.jpg",
    shopName: "Hodan Wholesale Mart",
    endsInHours: 11,
    badge: "Flash Deal",
  },
  {
    id: "deal_10",
    slug: "stainless-cooker-set",
    nameEn: "Stainless Steel Premium Cookware & Pan Set (7pcs)",
    nameSo: "Qalabka Birta Ah Ee Jikada Oo 7 Qaybood Ah",
    category: "Home & Kitchen",
    originalPrice: 95.0,
    dealPrice: 66.5,
    discountPercent: 30,
    image: "/categories/ref-cat-2.jpg",
    shopName: "Hodan Wholesale Mart",
    endsInHours: 9,
    badge: "Flash Deal",
  },
  {
    id: "deal_11",
    slug: "organic-baby-care-apparel",
    nameEn: "Organic Baby Skincare Lotion & Soft Cotton Wear Bundle",
    nameSo: "Kareemka Ilmaha & Dhex-xidho Cudbi Ah Oo Jilicsan",
    category: "Baby & Kids",
    originalPrice: 28.0,
    dealPrice: 19.6,
    discountPercent: 30,
    image: "/categories/cat-baby.jpg",
    shopName: "Liido Marine Superstore & Fresh Market",
    endsInHours: 10,
    badge: "Limited Stock",
  },
  {
    id: "deal_12",
    slug: "halal-prime-camel-lamb-meat",
    nameEn: "Fresh Halal Somali Lamb & Prime Camel Chops (2kg)",
    nameSo: "Hilib Wan & Geel Cusub Oo Xalaal Ah (2kg)",
    category: "Halal Meat & Poultry",
    originalPrice: 24.0,
    dealPrice: 17.5,
    discountPercent: 27,
    image: "/categories/cat-meat.jpg",
    shopName: "Liido Marine Superstore & Fresh Market",
    endsInHours: 8,
    badge: "Best Seller",
  },
  {
    id: "deal_13",
    slug: "cordless-power-drill-kit",
    nameEn: "20V Cordless Lithium Power Drill with 24-Piece Bit Kit",
    nameSo: "Dalac Koronto 20V Oo Leh 24 Qaybood Oo Madax Ah",
    category: "Hardware & Tools",
    originalPrice: 78.0,
    dealPrice: 54.6,
    discountPercent: 30,
    image: "/categories/ref-cat-5.jpg",
    shopName: "Hargeisa Central Plaza & Spice Souq",
    endsInHours: 15,
    badge: "Flash Deal",
  },
  {
    id: "deal_14",
    slug: "match-football-dumbbells",
    nameEn: "Official Match Football & Chrome Gym Dumbbell Set",
    nameSo: "Kubad Cagta Oo Rasmi Ah & Qalabka Miisaanka Jimicsiga",
    category: "Sports & Fitness",
    originalPrice: 45.0,
    dealPrice: 31.5,
    discountPercent: 30,
    image: "/categories/cat-sports.jpg",
    shopName: "Catalonia Plaza & Mediterranean Market",
    endsInHours: 16,
    badge: "Weekend Special",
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
        if (data.success && Array.isArray(data.products) && data.products.length >= DEALS.length) {
          const discountProducts = data.products.map((p: any, idx: number) => {
            const v = p.variants?.[0] || {};
            const original = v.compareAtPrice || (v.price ? v.price * 1.25 : 3.0);
            const deal = v.price || 2.5;
            const discount = Math.max(10, Math.round(((original - deal) / original) * 100));
            const fallback = DEALS[idx % DEALS.length];
            return {
              id: p.id,
              slug: p.slug,
              nameEn: p.nameEn,
              nameSo: p.nameSo || p.nameEn,
              category: p.category?.nameEn || fallback.category,
              originalPrice: original,
              dealPrice: deal,
              discountPercent: discount,
              image: p.primaryImage || fallback.image,
              shopName: p.shop?.name || fallback.shopName,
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
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0D0E11] text-[#171717] dark:text-[#EAEAEA] font-sans transition-colors duration-200">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Hero Header */}
        <div className="bg-gradient-to-r from-[#03045E] via-[#020344] to-[#17285E] rounded-3xl p-8 sm:p-12 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{lang === "en" ? "14 Verified Real Deals" : "14 Qiimo Dhimis Oo La Xaqiijiyay"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {lang === "en" ? "Exclusive Marketplace Deals" : "Qiimo Dhimis Gaar Ah Oo Suuqa"}
            </h1>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
              {lang === "en"
                ? "Enjoy up to 35% discount on smartphones, electronics, luxury fashion, fresh camel milk, bakery, spices, and verified merchant catalog items."
                : "Ka faa'iideyso qiimo dhimis ilaa 35% ah oo ku saabsan taleefannada, elektarooniga, dharka casriga ah, caanaha geela iyo alaabta dukaamada rasmiga ah."}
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
                  : "bg-white dark:bg-[#16181D] text-[#6B7280] dark:text-[#9DA4B0] border border-[#CCCBD0] dark:border-[#2B303B] hover:text-[#171717] dark:hover:text-white"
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
              className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#2B303B] p-6 shadow-xs hover:shadow-xl hover:border-[#03045E] dark:hover:border-[#5B8DEF] transition duration-300 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Top Badge & Discount Pill */}
              <div className="flex items-center justify-between mb-4">
                <span className="bg-[#FE974A] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{deal.badge}</span>
                </span>
                <span className="bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-black px-2.5 py-1 rounded-lg">
                  -{deal.discountPercent}%
                </span>
              </div>

              {/* Real Product Image Thumbnail */}
              <div className="relative w-full h-48 rounded-2xl overflow-hidden mb-4 bg-gray-100 dark:bg-[#20242C] border border-[#CCCBD0]/30 dark:border-[#2B303B]">
                <Image
                  src={deal.image}
                  alt={deal.nameEn}
                  fill
                  unoptimized={true}
                  loading="eager"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-108 transition duration-500 ease-out"
                />
                <span className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {deal.category}
                </span>
              </div>

              {/* Content */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#9DA4B0]">
                  <Store className="w-3.5 h-3.5 text-[#03045E] dark:text-[#5B8DEF] shrink-0" />
                  <span className="font-semibold truncate">{deal.shopName}</span>
                </div>

                <Link
                  href={`/product/${deal.slug}`}
                  className="font-bold text-base text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#5B8DEF] transition line-clamp-1 block"
                >
                  {lang === "en" ? deal.nameEn : deal.nameSo}
                </Link>

                {/* Price */}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#03045E] dark:text-[#5B8DEF]">
                    ${deal.dealPrice.toFixed(2)}
                  </span>
                  <span className="text-sm line-through text-[#6B7280] dark:text-[#9DA4B0]">
                    ${deal.originalPrice.toFixed(2)}
                  </span>
                </div>

                {/* Countdown Timer */}
                <div className="flex items-center gap-1.5 text-xs text-[#FE974A] font-bold bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-xl">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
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
                      : "bg-[#03045E] hover:bg-[#020344] text-white shadow-md shadow-[#03045E]/20"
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
