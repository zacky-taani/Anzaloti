"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowRight, Send } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";

const DEFAULT_CATEGORIES = [
  { id: "c1", name: "Cake & Milk", nameSo: "Keeg & Caano", items: "3 items", image: "/categories/cat-1.png", bg: "#F2FCE4", slug: "cake-milk" },
  { id: "c2", name: "Organic Kiwi", nameSo: "Kiwi Dabiici ah", items: "15 items", image: "/categories/cat-2.png", bg: "#FFFCEB", slug: "fruits" },
  { id: "c3", name: "Peach", nameSo: "Fersig", items: "3 items", image: "/categories/cat-3.png", bg: "#ECFFEC", slug: "fruits" },
  { id: "c4", name: "Red Apple", nameSo: "Tufaax Cas", items: "3 items", image: "/categories/cat-4.png", bg: "#FEEFEA", slug: "fruits" },
  { id: "c5", name: "Snack", nameSo: "Cunto Fudud", items: "10 items", image: "/categories/cat-5.png", bg: "#FFF3EB", slug: "snack" },
  { id: "c6", name: "Vegetables", nameSo: "Khudaar Cagaaran", items: "7 items", image: "/categories/cat-6.png", bg: "#FFF3FF", slug: "vegetables" },
  { id: "c7", name: "Strawberry", nameSo: "Faraawlo", items: "5 items", image: "/categories/cat-7.png", bg: "#F2FCE4", slug: "fruits" },
  { id: "c8", name: "Black plum", nameSo: "Plum Madow", items: "10 items", image: "/categories/cat-8.png", bg: "#FEEFEA", slug: "fruits" },
  { id: "c9", name: "Custard Apple", nameSo: "Tufaaxa Macaan", items: "3 items", image: "/categories/cat-9.png", bg: "#FFFCEB", slug: "fruits" },
  { id: "c10", name: "Coffee & Tea", nameSo: "Bun & Shaah", items: "7 items", image: "/categories/cat-10.png", bg: "#FEEFEA", slug: "coffee-tea" },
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
    branches: 2,
    rating: 4.9,
    plan: "Standard Partner",
    badges: ["Verified Merchant", "Anzaloti Express"],
  },
  {
    id: "s2",
    name: "Dalsan Organic Groceries",
    slug: "dalsan-organic-groceries",
    desc: "Certified organic camel milk, river valley honey and natural Somali farm produce.",
    branches: 1,
    rating: 5.0,
    plan: "Premium Flagship",
    badges: ["Official Store", "Top Rated Seller"],
  },
  {
    id: "s3",
    name: "Hodan Daily Essentials",
    slug: "hodan-daily-essentials",
    desc: "High quality pantry items, rice, pasta, cooking oil and local spices in Hodan.",
    branches: 1,
    rating: 4.8,
    plan: "Verified Partner",
    badges: ["Verified Merchant"],
  },
];

export default function MarketplaceHomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [shops, setShops] = useState(DEFAULT_SHOPS);

  useEffect(() => {
    // 1. Fetch categories
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const bgColors = ["#F2FCE4", "#FFFCEB", "#ECFFEC", "#FEEFEA", "#FFF3EB", "#FFF3FF"];
          const mapped = data.categories.slice(0, 10).map((c: any, idx: number) => ({
            id: c.id,
            name: c.nameEn,
            nameSo: c.nameSo,
            items: `${c.subcategories?.length || 5} items`,
            image: `/categories/cat-${(idx % 10) + 1}.png`,
            bg: bgColors[idx % bgColors.length],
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
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#253D4E]">
      {/* 1. STORE HEADER */}
      <AuthHeader />

      <main className="flex-1 max-w-[1600px] mx-auto px-4 sm:px-8 py-8 w-full space-y-12">
        {/* 2. HERO SLIDER BANNER (Exact replica of home-page-1.png) */}
        <section className="relative overflow-hidden rounded-[30px] border border-[#BCE3C9]/40 bg-[#DEF9EC] min-h-[420px] sm:min-h-[460px] flex items-center justify-between p-6 sm:p-12 lg:p-16">
          {/* Subtle background sketched pattern */}
          <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#3BB77E_1px,transparent_1px)] [background-size:20px_20px]" />

          {/* Slider Prev/Next Controls */}
          <button
            onClick={() => setActiveSlide((prev) => (prev === 0 ? 1 : 0))}
            className="absolute left-4 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#253D4E] hover:text-[#3BB77E] transition shadow-md flex items-center justify-center"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setActiveSlide((prev) => (prev === 0 ? 1 : 0))}
            className="absolute right-4 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#253D4E] hover:text-[#3BB77E] transition shadow-md flex items-center justify-center"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Left Text & Subscribe Box */}
          <div className="relative z-10 max-w-xl pl-6 sm:pl-10">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-[#253D4E] leading-[1.15] tracking-tight mb-4">
              Fresh Vegetables <br />
              Big discount
            </h1>
            <p className="text-[#7E7E7E] text-lg sm:text-xl font-medium mb-8">
              Tell your story
            </p>

            {/* Newsletter Subscribe Input with Paper Airplane */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex items-center bg-white rounded-full p-2 max-w-[460px] shadow-sm border border-[#ECECEC]"
            >
              <div className="pl-4 text-[#7E7E7E]">
                <Send className="w-4 h-4 text-[#3BB77E]" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full px-4 text-sm text-[#253D4E] outline-none bg-transparent placeholder-[#838383]"
              />
              <button
                type="submit"
                className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-full font-bold text-sm shrink-0 shadow-sm"
              >
                Subscribe
              </button>
            </form>

            {/* Pagination Dots */}
            <div className="flex items-center gap-2 mt-10">
              <span
                onClick={() => setActiveSlide(0)}
                className={`w-3 h-3 rounded-full cursor-pointer transition ${
                  activeSlide === 0
                    ? "bg-[#3BB77E] ring-2 ring-[#3BB77E]/30"
                    : "border-2 border-[#253D4E] bg-transparent"
                }`}
              />
              <span
                onClick={() => setActiveSlide(1)}
                className={`w-3 h-3 rounded-full cursor-pointer transition ${
                  activeSlide === 1
                    ? "bg-[#3BB77E] ring-2 ring-[#3BB77E]/30"
                    : "border-2 border-[#253D4E] bg-transparent"
                }`}
              />
            </div>
          </div>

          {/* Right Fresh Grocery Bag Illustration (from home-page-1.png) */}
          <div className="hidden lg:block relative z-10 w-[580px] h-[400px] shrink-0">
            <img
              src="/home-hero-slider.png"
              alt="Fresh vegetables in canvas bag"
              className="w-full h-full object-cover object-right pointer-events-none drop-shadow-sm"
            />
          </div>
        </section>

        {/* 3. FEATURED CATEGORIES SECTION (Exact replica of home-page-1.png) */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-[#253D4E] tracking-tight">
              Featured Categories
            </h2>
            <div className="flex items-center gap-2">
              <button
                aria-label="Previous categories"
                className="w-10 h-10 rounded-full bg-[#F2F3F4] hover:bg-[#3BB77E] hover:text-white text-[#7E7E7E] transition flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                aria-label="Next categories"
                className="w-10 h-10 rounded-full bg-[#F2F3F4] hover:bg-[#3BB77E] hover:text-white text-[#7E7E7E] transition flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 10 Category Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="group p-4 rounded-[16px] border border-[#ECECEC] text-center flex flex-col items-center justify-between hover:shadow-lg hover:border-[#BCE3C9] transition-all transform hover:-translate-y-1"
                style={{ backgroundColor: cat.bg }}
              >
                <div className="w-20 h-20 mb-3 flex items-center justify-center overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition duration-300"
                  />
                </div>
                <h3 className="font-bold text-[14px] text-[#253D4E] group-hover:text-[#3BB77E] transition leading-snug line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[12px] text-[#7E7E7E] font-medium mt-1">
                  {cat.items}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. POPULAR FRESH PRODUCTS (Dynamic Marketplace Grid) */}
        <section className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-black text-[#253D4E] tracking-tight">
                Popular Products
              </h2>
              <p className="text-sm text-[#7E7E7E] mt-1">
                Authentic fresh groceries, camel milk, and daily essentials delivered to your door
              </p>
            </div>
            <Link
              href="/search"
              className="text-sm font-bold text-[#2F4EFF] hover:underline flex items-center gap-1"
            >
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                className="group bg-white rounded-2xl border border-[#ECECEC] p-4 hover:shadow-xl hover:border-[#2F4EFF]/40 transition-all flex flex-col justify-between"
              >
                <div className="relative w-full aspect-square bg-[#F8F9FA] rounded-xl mb-3 flex items-center justify-center overflow-hidden p-4">
                  <Link href={`/product/${p.slug}`} className="w-full h-full flex items-center justify-center">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                    />
                  </Link>
                  {p.badge && (
                    <span className="absolute top-2 left-2 bg-[#2F4EFF] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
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
                    className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white text-[#7E7E7E] hover:text-rose-500 rounded-full shadow-sm transition"
                  >
                    <span className="text-xs">♥</span>
                  </button>
                </div>

                <div>
                  <span className="text-[11px] text-[#7E7E7E] block truncate">{p.shop}</span>
                  <Link
                    href={`/product/${p.slug}`}
                    className="font-bold text-sm text-[#253D4E] group-hover:text-[#2F4EFF] transition line-clamp-2 leading-snug mt-0.5 block"
                  >
                    {p.name}
                  </Link>

                  <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-[#F2F3F4]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-[#2F4EFF]">
                        ${p.price.toFixed(2)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-xs line-through text-[#7E7E7E]">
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
                    className="mt-3 w-full py-2 bg-[#F2FCE4] hover:bg-[#3BB77E] text-[#3BB77E] hover:text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>+ Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. PROMOTED VERIFIED SHOPS SECTION */}
        <section className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-black text-[#253D4E] tracking-tight">
                Promoted Verified Shops
              </h2>
              <p className="text-sm text-[#7E7E7E] mt-1">
                Top rated certified merchants in Mogadishu with same-day express dispatch
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <Link
                key={shop.id}
                href={`/shop/${shop.slug}`}
                className="group bg-white rounded-3xl border border-[#ECECEC] p-6 hover:shadow-xl hover:border-[#2F4EFF]/40 transition-all transform hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#2F4EFF] bg-[#EFF4FF] px-2.5 py-0.5 rounded-full">
                      {shop.plan}
                    </span>
                    <span className="text-xs font-bold text-[#34BF87]">★ {shop.rating}</span>
                  </div>

                  <h3 className="text-lg font-black text-[#253D4E] group-hover:text-[#2F4EFF] transition mb-1.5">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-[#7E7E7E] leading-relaxed line-clamp-2 mb-4">
                    {shop.desc}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {shop.badges.map((b) => (
                      <span
                        key={b}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F4F5F7] text-[#253D4E] border border-[#ECECEC]"
                      >
                        ✓ {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#ECECEC] flex items-center justify-between text-xs font-bold text-[#2F4EFF]">
                  <span>Visit Shop Storefront</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* 6. NEWSLETTER BANNER, 5 VALUE FEATURES & MULTI-COLUMN FOOTER */}
      <AuthFooter />
    </div>
  );
}
