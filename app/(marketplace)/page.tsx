"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  Award,
  Wallet,
  Clock,
  Send,
  ShieldCheck,
  Store,
  Truck,
  Star,
  Heart,
} from "lucide-react";
import { TrustBadgeIcon } from "@/components/ui/TrustBadgeIcon";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import ShopByCategory from "@/components/marketplace/ShopByCategory";
import WholesaleBanner from "@/components/marketplace/WholesaleBanner";
import FeaturedWholesaleProducts from "@/components/marketplace/FeaturedWholesaleProducts";

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    name: "Fresh Somali Bananas (1kg)",
    nameSo: "Muus Cusub Oo Soomaali Ah (1kg)",
    shop: "Bakaara Fresh Supermarket",
    price: 2.5,
    oldPrice: 3.0,
    rating: 4.9,
    image: "/products/trending/bananas.jpg",
    slug: "fresh-somali-bananas",
    badge: "Anzaloti Express",
  },
  {
    id: "p2",
    name: "Somali Camel Milk (1L Pure)",
    nameSo: "Caano Geel Oo Saafi Ah (1L)",
    shop: "Dalsan Organic Farm",
    price: 4.0,
    oldPrice: 5.0,
    rating: 5.0,
    image: "/products/trending/camel-milk.jpg",
    slug: "somali-camel-milk",
    badge: "Official Store",
  },
  {
    id: "p3",
    name: "Organic Sweet Papaya",
    nameSo: "Babaay Macaan Oo Dabiici Ah",
    shop: "Bakaara Fresh Supermarket",
    price: 3.2,
    oldPrice: null,
    rating: 4.8,
    image: "/products/trending/papaya.jpg",
    slug: "organic-sweet-papaya",
    badge: "Verified Merchant",
  },
  {
    id: "p4",
    name: "Red Apple Box (Selected)",
    nameSo: "Sanduuq Tufaax Cas Ah (2kg)",
    shop: "Bakaara Fresh Supermarket",
    price: 5.5,
    oldPrice: 6.5,
    rating: 4.9,
    image: "/products/trending/red-apples.jpg",
    slug: "red-apple-box",
    badge: "Top Rated Seller",
  },
  {
    id: "p5",
    name: "Somali Spiced Coffee & Tea",
    nameSo: "Shaah & Bun Soomaali Ah Oo Xawaash Leh",
    shop: "Dalsan Organic Farm",
    price: 6.0,
    oldPrice: null,
    rating: 4.9,
    image: "/products/trending/spiced-coffee-tea.jpg",
    slug: "spiced-tea-coffee",
    badge: "Anzaloti Express",
  },
];

const DEFAULT_SHOPS = [
  {
    id: "s1",
    name: "Bakaara Fresh Supermarket",
    slug: "bakaara-fresh-supermarket",
    desc: "Mogadishu's leading fresh groceries, fruits, vegetables and household distributor.",
    branches: 3,
    rating: 4.9,
    plan: "Standard Partner",
    badges: ["Verified Merchant", "Anzaloti Express"],
  },
  {
    id: "s2",
    name: "Dalsan Organic Groceries",
    slug: "dalsan-organic-groceries",
    desc: "Certified organic camel milk, river valley honey and natural Somali farm produce.",
    branches: 2,
    rating: 5.0,
    plan: "Enterprise Merchant",
    badges: ["Official Store", "Anzaloti Express"],
  },
];

export default function HomePage() {
  const lang = useLanguageStore((state) => state.lang);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [shops, setShops] = useState(DEFAULT_SHOPS);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    // 1. Fetch products
    fetch("/api/marketplace/products?limit=100")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const mapped = data.products.map((p: any) => ({
            id: p.id,
            name: p.nameEn,
            nameSo: p.nameSo,
            shop: p.shop?.name || "Verified Merchant",
            price: p.minPrice || p.variants?.[0]?.price || 2.5,
            oldPrice: p.variants?.[0]?.compareAtPrice || null,
            rating: 4.9,
            image: p.primaryImage || p.images?.[0]?.fileUrl || "/products/trending/camel-milk.jpg",
            slug: p.slug,
            badge: "Anzaloti Express",
          }));
          const defaultSlugs = new Set(DEFAULT_PRODUCTS.map((d) => d.slug));
          const extra = mapped.filter((m: any) => !defaultSlugs.has(m.slug));
          setProducts([...DEFAULT_PRODUCTS, ...extra].slice(0, 5));
        }
      })
      .catch(() => {});

    // 2. Fetch shops
    fetch("/api/marketplace/shops?limit=6")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.shops) && data.shops.length > 0) {
          const mapped = data.shops.map((s: any) => ({
            id: s.id,
            name: s.name,
            slug: s.slug,
            desc: `${s.branchesCount} branch(es) in ${s.location}. Express fulfillment.`,
            branches: s.branchesCount,
            rating: s.rating || 4.9,
            plan: s.plan,
            badges: s.isOfficialStore ? ["Official Store", "Anzaloti Express"] : ["Verified Merchant"],
          }));
          setShops(mapped);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-black font-sans text-[#171717] dark:text-white transition-colors duration-200">
      {/* 1. STORE HEADER */}
      <AuthHeader />

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 py-8 w-full space-y-12">
        {/* 2. HERO SHOWCASE (Pure white in light mode, crisp black in dark mode, zero gradients) */}
        <section className="overflow-hidden rounded-[24px] bg-white dark:bg-[#0A0A0C] border border-[#CCCBD0] dark:border-[#222226] min-h-[440px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-14 gap-10 shadow-sm transition-colors duration-200">
          {/* Left Text & Actions */}
          <div className="max-w-2xl space-y-5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#171717] dark:text-white tracking-normal flex flex-col gap-2 leading-[1.2]">
              {lang === "en" ? (
                <>
                  <span className="block leading-[1.2] sm:whitespace-nowrap">A world where you find</span>
                  <span className="block leading-[1.2] text-[#03045E] dark:text-[#7090FF]">
                    everything you need,
                  </span>
                  <span className="block leading-[1.2]">right in your hands.</span>
                </>
              ) : (
                <>
                  <span className="block leading-[1.2]">Duni aad wax walba</span>
                  <span className="block leading-[1.2] text-[#03045E] dark:text-[#7090FF]">
                    ka heli karto,
                  </span>
                  <span className="block leading-[1.2]">oo gacantaada ku jirta.</span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-[17px] text-[#374151] dark:text-[#D4D4D8] font-normal leading-[1.65] tracking-normal max-w-xl">
              {lang === "en" ? (
                <>
                  Shop authentic Somali fresh farm produce, groceries, electronics, and daily essentials with same-day doorstep delivery by{" "}
                  <strong className="text-[#171717] dark:text-white font-bold">Anzaloti-Delivery</strong>.
                </>
              ) : (
                <>
                  Ka iibso khudaarta beeraha Soomaaliyeed, raashin cusub, elektaroonig iyo waxyaabaha maalinlaha ah adoo ku helaya gaarsiin degdeg ah oo{" "}
                  <strong className="text-[#171717] dark:text-white font-bold">Anzaloti-Delivery</strong> ah.
                </>
              )}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/search"
                className="px-7 py-3.5 bg-[#03045E] hover:bg-[#020344] active:scale-[0.98] text-white font-bold rounded-xl text-sm transition-all flex items-center gap-2 group"
              >
                <span>{lang === "en" ? "Shop Marketplace" : "Adeegso Suuqa"}</span>
                <ArrowRight aria-hidden="true" className="w-[16px] h-[16px] group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/order-tracking"
                className="px-6 py-3.5 bg-[#F4F5F7] dark:bg-[#111113] border border-[#CCCBD0] dark:border-[#27272A] hover:bg-[#E5E7EB] dark:hover:bg-[#18181B] text-[#171717] dark:text-white font-bold rounded-xl text-sm transition-all flex items-center gap-2"
              >
                <Truck aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                <span>{lang === "en" ? "Track Delivery" : "Raac Gaarsiinta"}</span>
              </Link>
              <Link
                href="/register/vendor"
                className="px-6 py-3.5 bg-[#EFF4FF] dark:bg-[#111113] hover:bg-[#E1EAFF] dark:hover:bg-[#18181B] text-[#03045E] dark:text-[#7090FF] border border-[#03045E]/25 dark:border-[#27272A] font-bold rounded-xl text-sm transition-all flex items-center gap-2"
              >
                <Store aria-hidden="true" className="w-[16px] h-[16px]" />
                <span>{lang === "en" ? "Become a Merchant" : "Noqo Ganacsade"}</span>
              </Link>
            </div>

            {/* Quick Trust Row */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm font-semibold text-[#4B5563] dark:text-[#A1A1AA]">
              <div className="flex items-center gap-2">
                <Truck aria-hidden="true" className="w-[16px] h-[16px] text-[#FE974A]" />
                <span>{lang === "en" ? "Same-Day Doorstep Dispatch" : "Gaarsiin Maalinta Gudaheeda ah"}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck aria-hidden="true" className="w-[16px] h-[16px] text-[#34BF87]" />
                <span>{lang === "en" ? "100% Escrow Protection" : "100% Lacag Bixin Aamin ah"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Wallet aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                <span>EVC Plus • ZAAD • SAHAL</span>
              </div>
            </div>
          </div>

          {/* Right Feature Info Card */}
          <div className="w-full lg:w-[450px] shrink-0 bg-white dark:bg-[#111113] rounded-2xl border border-[#CCCBD0] dark:border-[#222226] p-6 shadow-sm space-y-4">
            <div className="pb-3.5 border-b border-[#CCCBD0] dark:border-[#222226]">
              <h3 className="font-black text-base sm:text-lg text-[#171717] dark:text-white tracking-normal leading-snug">
                {lang === "en" ? "Why Shop on Anzaloti" : "Maxaad U Dooranaysaa Anzaloti"}
              </h3>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                {lang === "en"
                  ? "Somali commerce with rapid doorstep logistics"
                  : "Ganacsi la hubo & gaarsiin degdeg ah oo albaabkaaga timaada"}
              </p>
            </div>

            {/* 3 Clean Feature Tiles */}
            <div className="space-y-3">
              {/* 1. Fleet */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0A0A0C] border border-[#CCCBD0]/80 dark:border-[#222226] transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#03045E] text-white flex items-center justify-center shrink-0">
                  <Truck aria-hidden="true" className="w-[20px] h-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                    Anzaloti-Delivery Fleet
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Live GPS tracking across motorbikes, cars & bajaj with 4-digit doorstep security OTP handover."
                      : "Raacitaanka tooska ah ee mootooyinka, baabuurta iyo bajaajta oo wata lambarka sirta ah ee OTP albaabka."}
                  </p>
                </div>
              </div>

              {/* 2. Escrow */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0A0A0C] border border-[#CCCBD0]/80 dark:border-[#222226] transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#34BF87] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck aria-hidden="true" className="w-[20px] h-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                    {lang === "en" ? "100% Escrow Protection" : "100% Ilaalinta Lacagta"}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Pay via EVC Plus, ZAAD, or SAHAL. Merchant receives funds only after your in-person inspection."
                      : "Ku bixi EVC Plus, ZAAD, ama SAHAL. Ganacsaduhu wuxuu lacagta helayaa markaad badeecadaada gacanta ku hubiso."}
                  </p>
                </div>
              </div>

              {/* 3. Verified Somali Merchants */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0A0A0C] border border-[#CCCBD0]/80 dark:border-[#222226] transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#FE974A] text-white flex items-center justify-center shrink-0">
                  <Award aria-hidden="true" className="w-[20px] h-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                    {lang === "en" ? "Verified Somali Merchants" : "Ganacsato Soomaaliyeed oo La Hubiyay"}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Direct from certified Mogadishu & Hargeisa retailers, farmer cooperatives, and brand stores."
                      : "Toos uga soo iibso dukaamada Muqdisho & Hargeysa, iskaashatooyinka beeraha iyo xarumaha sumadaha leh."}
                  </p>
                </div>
              </div>
            </div>

            {/* Card Bottom Trust Stats Strip */}
            <div className="pt-3 border-t border-[#CCCBD0] dark:border-[#222226] grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0A0A0C] border border-[#CCCBD0]/70 dark:border-[#222226]">
                <div className="text-xs sm:text-sm font-black text-[#03045E] dark:text-[#7090FF]">
                  {lang === "en" ? "2 Hours" : "2 Saac"}
                </div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] font-medium mt-0.5">
                  {lang === "en" ? "Avg. Delivery" : "Celcelis Gaarsiin"}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0A0A0C] border border-[#CCCBD0]/70 dark:border-[#222226]">
                <div className="text-xs sm:text-sm font-black text-[#34BF87]">500+</div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] font-medium mt-0.5">
                  {lang === "en" ? "Verified Stores" : "Dukaamo La Hubo"}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#0A0A0C] border border-[#CCCBD0]/70 dark:border-[#222226]">
                <div className="text-xs sm:text-sm font-black text-[#FE974A]">4.9 <Star size={16} aria-hidden="true" className="inline-block align-text-bottom" /></div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] font-medium mt-0.5">
                  {lang === "en" ? "Customer Trust" : "Kalsoonida"}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. SHOP BY CATEGORY (B2B Wholesale Design Reference) */}
        <ShopByCategory />

        {/* 4. WHOLESALE PRICING & BENEFITS (B2B Wholesale Design Reference) */}
        <WholesaleBanner />

        {/* 5. FEATURED WHOLESALE PRODUCTS (Exact Reference Grid) */}
        <FeaturedWholesaleProducts />

        {/* 4. POPULAR PRODUCTS (Dynamic Marketplace Grid) */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
                {lang === "en" ? "Trending Marketplace Items" : "Badeecooyinka Ugu Caansan Suuqa"}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                {lang === "en"
                  ? "Authentic Somali farm produce, camel milk, and daily essentials delivered to your door"
                  : "Khudaarta beeraha Soomaaliyeed, caano geel, iyo waxyaabaha maalinlaha ah oo albaabkaaga lagugu keenayo"}
              </p>
            </div>
            <Link
              href="/search"
              className="text-xs sm:text-sm font-bold text-[#03045E] dark:text-[#7B96FF] hover:underline flex items-center gap-1"
            >
              <span>{lang === "en" ? "Explore All Products" : "Sahmi Dhammaan"}</span>
              <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                className="group bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] p-4 hover:shadow-xl hover:border-[#03045E]/40 transition-all flex flex-col justify-between"
              >
                <div className="relative w-full aspect-square bg-[#F4F5F7] dark:bg-[#1E1E1E] rounded-2xl mb-3 flex items-center justify-center overflow-hidden">
                  <Link href={`/product/${p.slug}`} className="w-full h-full flex items-center justify-center">
                    <Image
                      src={p.image}
                      alt={p.name}
                      width={400}
                      height={400}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </Link>
                  {p.badge && (
                    <span className="absolute top-2.5 left-2.5 bg-[#03045E] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                      <TrustBadgeIcon badge={p.badge} onDarkSurface /> {p.badge}
                    </span>
                  )}
                  {/* Quick Wishlist button */}
                  <button
                    onClick={() => {
                      try {
                        const stored = localStorage.getItem("anzaloti_wishlist");
                        let list = stored ? JSON.parse(stored) : [];
                        const exists = list.some((i: any) => i.id === p.id);
                        if (exists) {
                          list = list.filter((i: any) => i.id !== p.id);
                        } else {
                          list.push({
                            id: p.id,
                            slug: p.slug,
                            nameEn: p.name,
                            nameSo: p.nameSo || p.name,
                            price: p.price,
                            image: p.image,
                            shopName: p.shop,
                          });
                        }
                        localStorage.setItem("anzaloti_wishlist", JSON.stringify(list));
                        window.dispatchEvent(new Event("anzaloti-wishlist-updated"));
                      } catch {}
                    }}
                    aria-label="Wishlist"
                    className="absolute top-2.5 right-2.5 p-2 bg-white dark:bg-[#242424] hover:bg-rose-50 dark:hover:bg-rose-900/30 text-[#6B7280] dark:text-[#9A9FA5] hover:text-rose-500 rounded-full shadow-sm transition"
                  >
                    <Heart size={16} aria-hidden="true" className="inline-block align-text-bottom" />
                  </button>
                </div>

                <div>
                  <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] block truncate font-medium">{p.shop}</span>
                  <Link
                    href={`/product/${p.slug}`}
                    className="font-bold text-sm text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#7B96FF] transition line-clamp-2 leading-snug mt-0.5 block"
                  >
                    {lang === "so" && p.nameSo ? p.nameSo : p.name}
                  </Link>

                  <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-[#03045E] dark:text-[#5E7EFF]">
                        ${p.price.toFixed(2)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-xs line-through text-[#6B7280] dark:text-[#9A9FA5]">
                          ${p.oldPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-[#34BF87]"><Star size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {p.rating}</span>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => {
                      try {
                        const stored = localStorage.getItem("anzaloti_checkout_items");
                        let list = stored ? JSON.parse(stored) : [];
                        const existing = list.find((i: any) => i.productVariantId === p.id);
                        if (existing) {
                          existing.quantity += 1;
                        } else {
                          list.push({
                            productVariantId: p.id,
                            shopId: "shop_general",
                            shopName: p.shop,
                            branchId: "branch_main",
                            branchName: "Main Branch",
                            productName: p.name,
                            productImage: p.image,
                            sku: `SKU-${p.id.toUpperCase()}`,
                            quantity: 1,
                            unitPrice: p.price,
                            deliveryMethod: "Anzaloti-Delivery",
                          });
                        }
                        localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
                        window.dispatchEvent(new Event("anzaloti-cart-updated"));
                      } catch {}
                    }}
                    className="mt-3 w-full py-2.5 bg-[#EFF4FF] dark:bg-[#03045E]/20 hover:bg-[#03045E] dark:hover:bg-[#03045E] text-[#03045E] dark:text-[#7B96FF] hover:text-white dark:hover:text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>{lang === "en" ? "+ Add to Cart" : "+ Ku Dar Gaadhiga"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. PROMOTED VERIFIED SHOPS SECTION */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
                {lang === "en" ? "Verified Somali Stores" : "Dukaamada Soomaaliyeed ee La Hubiyay"}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                {lang === "en"
                  ? "Top rated certified retailers with multi-branch coverage and express dispatch"
                  : "Dukaamada ugu qiimeynta sarreeya ee leh laamo badan iyo gaarsiin degdeg ah"}
              </p>
            </div>
            <Link
              href="/shops"
              className="text-xs sm:text-sm font-bold text-[#03045E] dark:text-[#7B96FF] hover:underline flex items-center gap-1"
            >
              <span>{lang === "en" ? "Explore All Shops" : "Sahmi Dhammaan"}</span>
              <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <Link
                key={shop.id}
                href={`/shop/${shop.slug}`}
                className="group bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] p-6 hover:shadow-xl hover:border-[#03045E]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#03045E] dark:text-[#7B96FF] bg-[#EFF4FF] dark:bg-[#03045E]/20 px-2.5 py-0.5 rounded-full">
                      {shop.plan}
                    </span>
                    <span className="text-xs font-bold text-[#34BF87]"><Star size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {shop.rating}</span>
                  </div>

                  <h3 className="text-lg font-black text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#7B96FF] transition mb-1.5">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed line-clamp-2 mb-4">
                    {shop.desc}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {shop.badges.map((b) => (
                      <span
                        key={b}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F4F5F7] dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D]"
                      >
                        <TrustBadgeIcon badge={b} /> {lang === "so"
                            ? (b === "Official Store" ? "Dukaan Rasmi ah" : b === "Anzaloti Express" ? "Gaarsiin Degdeg ah" : "Ganacsade La Hubiyay")
                            : b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D] flex items-center justify-between text-xs font-bold text-[#03045E] dark:text-[#7B96FF]">
                  <span>{lang === "en" ? "Visit Shop Storefront" : "Booqo Dukaanka"}</span>
                  <ArrowRight aria-hidden="true" className="w-[16px] h-[16px] group-hover:translate-x-1 transition transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* 6. BRAND FOOTER */}
      <AuthFooter />
    </div>
  );
}
