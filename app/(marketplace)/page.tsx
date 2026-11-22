"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#F5F8FF] via-[#FFFFFF] to-[#EFF4FF] dark:from-[#1E2026] dark:via-[#171717] dark:to-[#1B1D24] border border-[#2F4EFF]/15 dark:border-[#3D3D3D] min-h-[380px] flex flex-col lg:flex-row items-center justify-between p-6 sm:p-8 lg:p-10 gap-8 shadow-sm dark:shadow-2xl transition-colors duration-200">
          {/* Brand decorative background radial glows */}
          <div className="absolute -top-32 -left-24 w-[480px] h-[480px] bg-[#2F4EFF]/10 dark:bg-[#2F4EFF]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-24 w-[420px] h-[420px] bg-[#34BF87]/10 dark:bg-[#2F4EFF]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#2F4EFF_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] dark:opacity-[0.05] pointer-events-none" />

          {/* Left Text & Actions */}
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#242424] border border-[#2F4EFF]/20 dark:border-[#3D3D3D] shadow-xs text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF]">
              <span className="flex h-2 w-2 rounded-full bg-[#34BF87] animate-pulse" />
              <span>Somalia&apos;s #1 Multi-Vendor Commerce & Logistics Network</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-[#171717] dark:text-white leading-[1.12] tracking-tight">
              Duni aad wax walba <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2F4EFF] to-[#4F75FF] dark:from-[#5E7EFF] dark:to-[#8EA6FF]">
                ka heli karto,
              </span>{" "}
              oo gacantaada ku jirta.
            </h1>

            <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9A9FA5] font-normal leading-relaxed max-w-xl">
              A world of everything, right in your hands. Shop authentic Somali fresh farm produce, groceries, electronics, and daily essentials with rapid doorstep delivery by{" "}
              <strong className="text-[#171717] dark:text-white font-semibold">Anzaloti-Delivery</strong>.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/search"
                className="px-6 py-3.5 bg-[#2F4EFF] hover:bg-[#2640D6] active:scale-[0.98] text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-[#2F4EFF]/25 flex items-center gap-2 group"
              >
                <span>Shop Marketplace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/order-tracking"
                className="px-5 py-3.5 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] hover:bg-gray-50 dark:hover:bg-[#2A2A2A] text-[#171717] dark:text-white font-bold rounded-xl text-sm transition shadow-xs flex items-center gap-2"
              >
                <Truck className="w-4 h-4 text-[#2F4EFF]" />
                <span>Track Delivery</span>
              </Link>
              <Link
                href="/register/vendor"
                className="px-5 py-3.5 bg-[#EFF4FF] dark:bg-[#2F4EFF]/15 hover:bg-[#E1EAFF] dark:hover:bg-[#2F4EFF]/25 text-[#2F4EFF] dark:text-[#7B96FF] border border-[#2F4EFF]/20 dark:border-[#2F4EFF]/30 font-bold rounded-xl text-sm transition flex items-center gap-2"
              >
                <Store className="w-4 h-4" />
                <span>Become a Merchant</span>
              </Link>
            </div>

            {/* Quick Trust Badges */}
            <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#6B7280] dark:text-[#9A9FA5]">
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#FE974A]" />
                <span>Same-Day Doorstep Dispatch</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#34BF87]" />
                <span>100% Escrow Protection</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F4EFF]" />
                <span>EVC Plus • ZAAD • SAHAL</span>
              </div>
            </div>
          </div>

          {/* Right Feature Info Card */}
          <div className="relative z-10 w-full lg:w-[440px] shrink-0 bg-white dark:bg-[#22242B] rounded-2xl sm:rounded-3xl border border-[#E5E7EB] dark:border-[#333640] p-5 sm:p-6 shadow-xl dark:shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECECEC] dark:border-[#333640]">
              <div>
                <h3 className="font-black text-base sm:text-lg text-[#171717] dark:text-white tracking-tight">
                  Why Shop on Anzaloti
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-0.5">
                  Verified Somali Commerce & Guaranteed Logistics
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] dark:text-[#7B96FF] text-[11px] font-extrabold uppercase tracking-wide">
                Verified
              </span>
            </div>

            {/* 3 Interactive Feature Tiles */}
            <div className="space-y-3">
              {/* 1. Fleet */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl sm:rounded-2xl bg-[#F8FAFF] dark:bg-[#1A1C22] border border-[#2F4EFF]/15 dark:border-[#30333D] transition hover:border-[#2F4EFF]/40 hover:shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2F4EFF] to-[#1E38C4] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#2F4EFF]/20">
                  <Truck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#171717] dark:text-white">
                      Anzaloti-Delivery Fleet
                    </h4>
                    <span className="text-[10px] font-bold text-[#2F4EFF] dark:text-[#7B96FF]">Live GPS</span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed mt-0.5">
                    Real-time GPS tracking across cars, bajaj & motorcycles with digital OTP verification.
                  </p>
                </div>
              </div>

              {/* 2. Escrow */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl sm:rounded-2xl bg-[#F6FBF8] dark:bg-[#1A1C22] border border-[#34BF87]/20 dark:border-[#30333D] transition hover:border-[#34BF87]/40 hover:shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#34BF87] to-[#1E8A5B] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#34BF87]/20">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#171717] dark:text-white">
                      100% Escrow Protection
                    </h4>
                    <span className="text-[10px] font-bold text-[#34BF87]">Instant Refund</span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed mt-0.5">
                    Pay with EVC Plus, ZAAD, or SAHAL. Merchant receives funds only after your inspection.
                  </p>
                </div>
              </div>

              {/* 3. Verified Merchants */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl sm:rounded-2xl bg-[#FFFBF5] dark:bg-[#1A1C22] border border-[#FE974A]/20 dark:border-[#30333D] transition hover:border-[#FE974A]/40 hover:shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FE974A] to-[#D97706] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#FE974A]/20">
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#171717] dark:text-white">
                      Verified Somali Merchants
                    </h4>
                    <span className="text-[10px] font-bold text-[#FE974A]">KYC Audited</span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed mt-0.5">
                    KYC verified stores, direct Somali farm cooperatives, and authentic local brands.
                  </p>
                </div>
              </div>
            </div>

            {/* Card Footer Guarantees */}
            <div className="pt-3 border-t border-[#ECECEC] dark:border-[#333640] flex items-center justify-between text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34BF87]" />
                <span>2,400+ Products Listed</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#2F4EFF]" />
                <span>48h Buyer Protection</span>
              </span>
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
                Trending Marketplace Items
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                Authentic Somali farm produce, camel milk, and daily essentials delivered to your door
              </p>
            </div>
            <Link
              href="/search"
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] dark:text-[#7B96FF] hover:underline flex items-center gap-1"
            >
              <span>Explore All Products</span>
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
                    {p.name}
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
                    <span>+ Add to Cart</span>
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
                Verified Somali Stores
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                Top rated certified retailers with multi-branch coverage and express dispatch
              </p>
            </div>
            <Link
              href="/shops"
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] dark:text-[#7B96FF] hover:underline flex items-center gap-1"
            >
              <span>Explore All Shops</span>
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
                        ✓ {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D] flex items-center justify-between text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF]">
                  <span>Visit Shop Storefront</span>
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
