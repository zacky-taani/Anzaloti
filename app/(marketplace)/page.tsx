"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  Send,
  ShieldCheck,
  Truck,
  Award,
  Store,
  Clock,
  CheckCircle2,
  Zap,
} from "lucide-react";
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
    image: "/categories/cat-4.png",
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
    image: "/categories/cat-1.png",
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
    image: "/categories/cat-2.png",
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
    image: "/categories/cat-4.png",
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
    image: "/categories/cat-10.png",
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
            image: p.primaryImage || p.images?.[0]?.fileUrl || "/categories/cat-1.png",
            slug: p.slug,
            badge: "Anzaloti Express",
          }));
          setProducts(mapped.slice(0, 10));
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
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#171717] font-sans text-[#171717] dark:text-white transition-colors duration-200">
      {/* 1. STORE HEADER */}
      <AuthHeader />

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 py-6 w-full space-y-8">
        {/* 2. HERO SHOWCASE (Aligned to brand.md §1.3 & §3.1) */}
        <section className="relative overflow-hidden rounded-[28px] sm:rounded-[32px] bg-gradient-to-br from-[#EEF4FF] via-[#F8FAFF] to-[#E3EBFF] dark:from-[#15171F] dark:via-[#191D27] dark:to-[#12141A] border border-[#2F4EFF]/20 dark:border-[#2C3242] min-h-[420px] flex flex-col lg:flex-row items-center justify-between p-6 sm:p-10 lg:p-12 gap-10 shadow-xl shadow-[#2F4EFF]/5 dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition-all duration-300">
          {/* Brand decorative background radial glows */}
          <div className="absolute -top-24 -left-20 w-[460px] h-[460px] bg-[#2F4EFF]/15 dark:bg-[#2F4EFF]/20 rounded-full blur-[90px] pointer-events-none" />
          <div className="absolute -bottom-24 -right-20 w-[400px] h-[400px] bg-[#34BF87]/15 dark:bg-[#34BF87]/15 rounded-full blur-[90px] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#2F4EFF_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.035] dark:opacity-[0.06] pointer-events-none" />

          {/* Left Text & Actions */}
          <div className="relative z-10 max-w-2xl space-y-5 sm:space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#0F172A] dark:text-white tracking-tight flex flex-col gap-1 sm:gap-2 leading-tight">
              {lang === "en" ? (
                <>
                  <span>A world where you find</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2F4EFF] via-[#3B66FF] to-[#2563EB] dark:from-[#5C7CFF] dark:via-[#7B96FF] dark:to-[#4F75FF] pb-1">
                    everything you need,
                  </span>
                  <span>right in your hands.</span>
                </>
              ) : (
                <>
                  <span>Duni aad wax walba</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2F4EFF] via-[#3B66FF] to-[#2563EB] dark:from-[#5C7CFF] dark:via-[#7B96FF] dark:to-[#4F75FF] pb-1">
                    ka heli karto,
                  </span>
                  <span>oo gacantaada ku jirta.</span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] font-normal leading-relaxed max-w-xl">
              {lang === "en" ? (
                <>
                  A world of everything, right in your hands. Shop authentic Somali fresh farm produce, groceries, electronics, and daily essentials with rapid doorstep delivery by{" "}
                  <strong className="text-[#0F172A] dark:text-white font-bold">Anzaloti-Delivery</strong>.
                </>
              ) : (
                <>
                  Dunida oo dhan, gacantaada ku jirta. Ka iibso khudaarta beeraha Soomaaliyeed, raashin cusub, elektaroonig iyo waxyaabaha maalinlaha ah adoo ku helaya gaarsiin degdeg ah oo{" "}
                  <strong className="text-[#0F172A] dark:text-white font-bold">Anzaloti-Delivery</strong> ah.
                </>
              )}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/search"
                className="px-6 py-3.5 bg-[#2F4EFF] hover:bg-[#233EC5] active:scale-[0.98] text-white font-extrabold rounded-xl text-sm transition-all shadow-lg shadow-[#2F4EFF]/30 flex items-center gap-2 group"
              >
                <span>{lang === "en" ? "Shop Marketplace" : "Adeegso Suuqa"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/order-tracking"
                className="px-5 py-3.5 bg-white dark:bg-[#202532] border border-[#CBD5E1] dark:border-[#384257] hover:bg-gray-50 dark:hover:bg-[#262C3B] text-[#0F172A] dark:text-white font-bold rounded-xl text-sm transition-all shadow-xs flex items-center gap-2"
              >
                <Truck className="w-4 h-4 text-[#2F4EFF] dark:text-[#7A98FF]" />
                <span>{lang === "en" ? "Track Delivery" : "Raac Gaarsiinta"}</span>
              </Link>
              <Link
                href="/register/vendor"
                className="px-5 py-3.5 bg-[#EFF4FF] dark:bg-[#2F4EFF]/15 hover:bg-[#E1EAFF] dark:hover:bg-[#2F4EFF]/25 text-[#2F4EFF] dark:text-[#7A98FF] border border-[#2F4EFF]/25 dark:border-[#2F4EFF]/35 font-bold rounded-xl text-sm transition-all flex items-center gap-2"
              >
                <Store className="w-4 h-4" />
                <span>{lang === "en" ? "Become a Merchant" : "Noqo Ganacsade"}</span>
              </Link>
            </div>

            {/* Quick Trust Badges */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#FE974A]" />
                <span>{lang === "en" ? "Same-Day Doorstep Dispatch" : "Gaarsiin Maalinta Gudaheeda ah"}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#34BF87]" />
                <span>{lang === "en" ? "100% Escrow Protection" : "100% Lacag Bixin Aamin ah"}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2F4EFF] dark:text-[#7A98FF]" />
                <span>EVC Plus • ZAAD • SAHAL</span>
              </div>
            </div>
          </div>

          {/* Right Feature Info Card */}
          <div className="relative z-10 w-full lg:w-[450px] shrink-0 bg-white/95 dark:bg-[#1C202C]/95 backdrop-blur-md rounded-2xl sm:rounded-3xl border border-[#CBD5E1]/80 dark:border-[#2F374A] p-5 sm:p-6 shadow-xl dark:shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E2E8F0] dark:border-[#2A3142]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-base sm:text-lg text-[#0F172A] dark:text-white tracking-tight">
                    {lang === "en" ? "Why Shop on Anzaloti" : "Maxaad U Dooranaysaa Anzaloti"}
                  </h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-[#ECFFEC] dark:bg-[#34BF87]/20 text-[#1E8A5B] dark:text-[#34BF87] border border-[#34BF87]/30">
                    {lang === "en" ? "Official" : "Rasmi"}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] dark:text-[#9A9FA5] mt-0.5">
                  {lang === "en"
                    ? "Guaranteed Somali Commerce & Rapid Doorstep Logistics"
                    : "Ganacsi La Hubo & Gaarsiin Degdeg ah oo Albaabkaaga Timaada"}
                </p>
              </div>
            </div>

            {/* 3 Interactive Feature Tiles */}
            <div className="space-y-3">
              {/* 1. Fleet */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl sm:rounded-2xl bg-[#F8FAFF] dark:bg-[#141720] border border-[#2F4EFF]/15 dark:border-[#293040] hover:border-[#2F4EFF]/40 dark:hover:border-[#2F4EFF]/50 transition-all shadow-xs group">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2F4EFF] to-[#1E38C4] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#2F4EFF]/25 group-hover:scale-105 transition-transform">
                  <Truck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#0F172A] dark:text-white group-hover:text-[#2F4EFF] dark:group-hover:text-[#7A98FF] transition-colors">
                      Anzaloti-Delivery Fleet
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[10px] font-extrabold text-[#2F4EFF] dark:text-[#7A98FF]">
                      Live GPS
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Live GPS tracking across motorbikes, cars & bajaj with 4-digit doorstep security OTP handover."
                      : "Raacitaanka tooska ah ee mootooyinka, baabuurta iyo bajaajta oo wata lambarka sirta ah ee OTP albaabka."}
                  </p>
                </div>
              </div>

              {/* 2. Escrow */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl sm:rounded-2xl bg-[#F6FBF8] dark:bg-[#141720] border border-[#34BF87]/20 dark:border-[#293040] hover:border-[#34BF87]/40 dark:hover:border-[#34BF87]/50 transition-all shadow-xs group">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#34BF87] to-[#199E66] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#34BF87]/25 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#0F172A] dark:text-white group-hover:text-[#34BF87] transition-colors">
                      {lang === "en" ? "100% Escrow Protection" : "100% Ilaalinta Lacagta"}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[#ECFFEC] dark:bg-[#34BF87]/20 text-[10px] font-extrabold text-[#1E8A5B] dark:text-[#34BF87]">
                      {lang === "en" ? "Instant Refund" : "Lacag Celin"}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Pay via EVC Plus, ZAAD, or SAHAL. Merchant receives funds only after your in-person inspection."
                      : "Ku bixi EVC Plus, ZAAD, ama SAHAL. Ganacsaduhu wuxuu lacagta helayaa markaad badeecadaada gacanta ku hubiso."}
                  </p>
                </div>
              </div>

              {/* 3. Verified Somali Merchants */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl sm:rounded-2xl bg-[#FFFBF5] dark:bg-[#141720] border border-[#FE974A]/20 dark:border-[#293040] hover:border-[#FE974A]/40 dark:hover:border-[#FE974A]/50 transition-all shadow-xs group">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FE974A] to-[#D97706] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#FE974A]/25 group-hover:scale-105 transition-transform">
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#0F172A] dark:text-white group-hover:text-[#FE974A] transition-colors">
                      {lang === "en" ? "Verified Somali Merchants" : "Ganacsato Soomaaliyeed oo La Hubiyay"}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFF8EB] dark:bg-[#FE974A]/20 text-[10px] font-extrabold text-[#B45309] dark:text-[#FE974A]">
                      {lang === "en" ? "KYC Audited" : "La Xaqiijiyay"}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Direct from certified Mogadishu & Hargeisa retailers, farmer cooperatives, and brand stores."
                      : "Toos uga soo iibso dukaamada Muqdisho & Hargeysa, iskaashatooyinka beeraha iyo xarumaha sumadaha leh."}
                  </p>
                </div>
              </div>
            </div>

            {/* Card Bottom Trust Stats Strip */}
            <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#2A3142] grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#141720] border border-[#E2E8F0]/70 dark:border-[#252C3B]">
                <div className="text-xs font-black text-[#2F4EFF] dark:text-[#7A98FF]">
                  {lang === "en" ? "2 Hours" : "2 Saac"}
                </div>
                <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-medium">
                  {lang === "en" ? "Avg. Delivery" : "Celcelis Gaarsiin"}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#141720] border border-[#E2E8F0]/70 dark:border-[#252C3B]">
                <div className="text-xs font-black text-[#34BF87]">500+</div>
                <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-medium">
                  {lang === "en" ? "Verified Stores" : "Dukaamo La Hubo"}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#141720] border border-[#E2E8F0]/70 dark:border-[#252C3B]">
                <div className="text-xs font-black text-[#FE974A]">4.9 ★</div>
                <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-medium">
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
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] dark:text-[#7B96FF] hover:underline flex items-center gap-1"
            >
              <span>{lang === "en" ? "Explore All Products" : "Sahmi Dhammaan"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                className="group bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] p-4 hover:shadow-xl hover:border-[#2F4EFF]/40 transition-all flex flex-col justify-between"
              >
                <div className="relative w-full aspect-square bg-[#F4F5F7] dark:bg-[#1E1E1E] rounded-2xl mb-3 flex items-center justify-center overflow-hidden p-4">
                  <Link href={`/product/${p.slug}`} className="w-full h-full flex items-center justify-center">
                    <Image
                      src={p.image}
                      alt={p.name}
                      width={400}
                      height={400}
                      className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                    />
                  </Link>
                  {p.badge && (
                    <span className="absolute top-2.5 left-2.5 bg-[#2F4EFF] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                      {p.badge}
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
                    <span className="text-xs">♥</span>
                  </button>
                </div>

                <div>
                  <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] block truncate font-medium">{p.shop}</span>
                  <Link
                    href={`/product/${p.slug}`}
                    className="font-bold text-sm text-[#171717] dark:text-white group-hover:text-[#2F4EFF] dark:group-hover:text-[#7B96FF] transition line-clamp-2 leading-snug mt-0.5 block"
                  >
                    {lang === "so" && p.nameSo ? p.nameSo : p.name}
                  </Link>

                  <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-[#2F4EFF] dark:text-[#5E7EFF]">
                        ${p.price.toFixed(2)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-xs line-through text-[#6B7280] dark:text-[#9A9FA5]">
                          ${p.oldPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-[#34BF87]">★ {p.rating}</span>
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
                    className="mt-3 w-full py-2.5 bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 hover:bg-[#2F4EFF] dark:hover:bg-[#2F4EFF] text-[#2F4EFF] dark:text-[#7B96FF] hover:text-white dark:hover:text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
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
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] dark:text-[#7B96FF] hover:underline flex items-center gap-1"
            >
              <span>{lang === "en" ? "Explore All Shops" : "Sahmi Dhammaan"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <Link
                key={shop.id}
                href={`/shop/${shop.slug}`}
                className="group bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] p-6 hover:shadow-xl hover:border-[#2F4EFF]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF] bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 px-2.5 py-0.5 rounded-full">
                      {shop.plan}
                    </span>
                    <span className="text-xs font-bold text-[#34BF87]">★ {shop.rating}</span>
                  </div>

                  <h3 className="text-lg font-black text-[#171717] dark:text-white group-hover:text-[#2F4EFF] dark:group-hover:text-[#7B96FF] transition mb-1.5">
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
                        ✓ {lang === "so"
                            ? (b === "Official Store" ? "Dukaan Rasmi ah" : b === "Anzaloti Express" ? "Gaarsiin Degdeg ah" : "Ganacsade La Hubiyay")
                            : b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D] flex items-center justify-between text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF]">
                  <span>{lang === "en" ? "Visit Shop Storefront" : "Booqo Dukaanka"}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition transform" />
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
