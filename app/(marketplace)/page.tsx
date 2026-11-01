"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Send,
  Sparkles,
  ShieldCheck,
  Truck,
  Award,
  Package,
  Store,
  Clock,
  Layers,
  ChevronRight,
} from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";

const DEFAULT_CATEGORIES = [
  { id: "c1", name: "Fresh Produce", nameSo: "Khudaarta & Raashinka", items: "48 items", image: "/categories/cat-6.png", bg: "#EFF4FF", slug: "vegetables" },
  { id: "c2", name: "Organic Fruits", nameSo: "Miraha Dabiiciga ah", items: "35 items", image: "/categories/cat-2.png", bg: "#FFF8EB", slug: "fruits" },
  { id: "c3", name: "Camel Milk & Dairy", nameSo: "Caano Geel & Caano", items: "24 items", image: "/categories/cat-1.png", bg: "#ECFFEC", slug: "dairy" },
  { id: "c4", name: "Bakery & Cakes", nameSo: "Keega & Rootiga", items: "16 items", image: "/categories/cat-3.png", bg: "#FFF3EB", slug: "cake-milk" },
  { id: "c5", name: "Coffee & Tea", nameSo: "Bun & Shaah", items: "27 items", image: "/categories/cat-10.png", bg: "#EFF4FF", slug: "coffee-tea" },
  { id: "c6", name: "Snacks & Sweets", nameSo: "Cunto Fudud & Macmacaan", items: "19 items", image: "/categories/cat-5.png", bg: "#FFF8EB", slug: "snack" },
];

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
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [shops, setShops] = useState(DEFAULT_SHOPS);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    // 1. Fetch categories
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const mapped = data.categories.slice(0, 8).map((c: any, idx: number) => ({
            id: c.id,
            name: c.nameEn || c.name,
            nameSo: c.nameSo,
            items: `${c._count?.products || 12} items`,
            image: `/categories/cat-${(idx % 10) + 1}.png`,
            bg: idx % 3 === 0 ? "#EFF4FF" : idx % 3 === 1 ? "#FFF8EB" : "#ECFFEC",
            slug: c.slug,
          }));
          setCategories(mapped);
        }
      })
      .catch(() => {});

    // 2. Fetch products
    fetch("/api/marketplace/products?limit=10")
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
          setProducts(mapped);
        }
      })
      .catch(() => {});

    // 3. Fetch shops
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

      <main className="flex-1 max-w-[1600px] mx-auto px-4 sm:px-8 py-8 w-full space-y-14">
        {/* 2. HERO SHOWCASE (Aligned to brand.md §1.3 & §3.1) */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#EFF4FF] via-[#F4F5F7] to-[#E1EAFF] border border-[#2F4EFF]/20 min-h-[440px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-16 gap-8 shadow-xs">
          {/* Subtle background decoration */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#2F4EFF_1px,transparent_1px)] [background-size:20px_20px]" />

          {/* Left Text & Actions */}
          <div className="relative z-10 max-w-2xl space-y-5">
            <span className="px-3.5 py-1 rounded-full text-xs font-black bg-[#2F4EFF] text-white inline-flex items-center gap-2 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Somalia&apos;s Premier Multi-Vendor Marketplace</span>
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-[#171717] leading-[1.15] tracking-tight">
              Duni aad wax walba <br className="hidden sm:inline" />
              <span className="text-[#2F4EFF]">ka heli karto,</span> oo gacantaada ku jirta.
            </h1>

            <p className="text-[#6B7280] text-base sm:text-lg font-medium leading-relaxed max-w-xl">
              A world of everything, right in your hands. Shop fresh farm produce, groceries, electronics, and local essentials with rapid doorstep delivery by <strong className="text-[#171717]">Anzaloti-Delivery</strong>.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/search"
                className="px-7 py-3.5 bg-[#2F4EFF] hover:bg-[#253ecb] text-white font-bold rounded-2xl text-sm transition shadow-lg shadow-[#2F4EFF]/25 flex items-center gap-2"
              >
                <span>Shop Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/order-tracking"
                className="px-6 py-3.5 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] hover:bg-gray-50 dark:hover:bg-[#2D2D2D] text-[#171717] dark:text-white font-bold rounded-2xl text-sm transition shadow-xs flex items-center gap-2"
              >
                <Truck className="w-4 h-4 text-[#2F4EFF]" />
                <span>Track Delivery</span>
              </Link>
              <Link
                href="/register/vendor"
                className="px-6 py-3.5 bg-[#ECFFEC] hover:bg-[#d9f7d9] text-[#34BF87] font-bold rounded-2xl text-sm transition flex items-center gap-2"
              >
                <Store className="w-4 h-4" />
                <span>Become a Merchant</span>
              </Link>
            </div>
          </div>

          {/* Right Feature Info Card */}
          <div className="relative z-10 w-full lg:w-96 bg-white/95 dark:bg-[#242424]/95 backdrop-blur-xs p-6 sm:p-7 rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] shadow-xl space-y-4">
            <h3 className="font-black text-base text-[#171717]">Why Shop on Anzaloti</h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#EFF4FF]/60 border border-[#2F4EFF]/10">
                <div className="w-9 h-9 rounded-xl bg-[#2F4EFF] text-white flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#171717]">Anzaloti-Delivery Fleet</h4>
                  <p className="text-[11px] text-[#6B7280]">Real-time live fleet tracking across cars, bajaj & motorcycles.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#ECFFEC]/60 border border-[#34BF87]/10">
                <div className="w-9 h-9 rounded-xl bg-[#34BF87] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#171717]">100% Escrow Protection</h4>
                  <p className="text-[11px] text-[#6B7280]">Pay securely via EVC Plus, ZAAD, or SAHAL with 48h dispute protection.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FFF8EB]/60 border border-[#FE974A]/10">
                <div className="w-9 h-9 rounded-xl bg-[#FE974A] text-white flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#171717]">Verified Somali Merchants</h4>
                  <p className="text-[11px] text-[#6B7280]">KYC audited retailers and genuine local community distributors.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FEATURED CATEGORIES SECTION */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
                Featured Categories
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                Explore popular departments from verified local retailers
              </p>
            </div>
            <Link
              href="/categories"
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] hover:underline flex items-center gap-1"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="group p-5 rounded-2xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] text-center flex flex-col items-center justify-between hover:shadow-md hover:border-[#2F4EFF]/50 transition-all bg-white dark:bg-[#242424]"
              >
                <div
                  className="w-16 h-16 rounded-2xl mb-3 flex items-center justify-center overflow-hidden p-2 group-hover:scale-105 transition"
                  style={{ backgroundColor: cat.bg }}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="font-bold text-xs sm:text-sm text-[#171717] group-hover:text-[#2F4EFF] transition leading-snug line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-[#6B7280] font-medium mt-1">
                  {cat.items}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. POPULAR PRODUCTS (Dynamic Marketplace Grid) */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
                Trending Marketplace Items
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                Authentic Somali farm produce, camel milk, and daily essentials delivered to your door
              </p>
            </div>
            <Link
              href="/search"
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] hover:underline flex items-center gap-1"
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
                <div className="relative w-full aspect-square bg-[#F4F5F7] rounded-2xl mb-3 flex items-center justify-center overflow-hidden p-4">
                  <Link href={`/product/${p.slug}`} className="w-full h-full flex items-center justify-center">
                    <img
                      src={p.image}
                      alt={p.name}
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
                    className="absolute top-2.5 right-2.5 p-2 bg-white dark:bg-[#242424] hover:bg-rose-50 dark:hover:bg-rose-900/30 text-[#6B7280] hover:text-rose-500 rounded-full shadow-sm transition"
                  >
                    <span className="text-xs">♥</span>
                  </button>
                </div>

                <div>
                  <span className="text-[11px] text-[#6B7280] block truncate font-medium">{p.shop}</span>
                  <Link
                    href={`/product/${p.slug}`}
                    className="font-bold text-sm text-[#171717] group-hover:text-[#2F4EFF] transition line-clamp-2 leading-snug mt-0.5 block"
                  >
                    {p.name}
                  </Link>

                  <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-[#CCCBD0]/40">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-[#2F4EFF]">
                        ${p.price.toFixed(2)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-xs line-through text-[#6B7280]">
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
                    className="mt-3 w-full py-2.5 bg-[#EFF4FF] hover:bg-[#2F4EFF] text-[#2F4EFF] hover:text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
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
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
                Verified Somali Stores
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                Top rated certified retailers with multi-branch coverage and express dispatch
              </p>
            </div>
            <Link
              href="/shops"
              className="text-xs sm:text-sm font-bold text-[#2F4EFF] hover:underline flex items-center gap-1"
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
                    <span className="text-xs font-bold text-[#2F4EFF] bg-[#EFF4FF] px-2.5 py-0.5 rounded-full">
                      {shop.plan}
                    </span>
                    <span className="text-xs font-bold text-[#34BF87]">★ {shop.rating}</span>
                  </div>

                  <h3 className="text-lg font-black text-[#171717] group-hover:text-[#2F4EFF] transition mb-1.5">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-[#6B7280] leading-relaxed line-clamp-2 mb-4">
                    {shop.desc}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {shop.badges.map((b) => (
                      <span
                        key={b}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F4F5F7] text-[#171717] border border-[#CCCBD0]"
                      >
                        ✓ {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#CCCBD0]/40 flex items-center justify-between text-xs font-bold text-[#2F4EFF]">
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
