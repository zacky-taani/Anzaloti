"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  Award,
  Wallet,
  ShieldCheck,
  Store,
  Truck,
  Heart,
} from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import ShopByCategory from "@/components/marketplace/ShopByCategory";
import ShopCard, { type ShopCardData } from "@/components/marketplace/ShopCard";
import WholesaleBanner from "@/components/marketplace/WholesaleBanner";
import FeaturedWholesaleProducts from "@/components/marketplace/FeaturedWholesaleProducts";

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    name: "Android Smartphone 128GB",
    nameSo: "Taleefan Android 128GB",
    shop: "Hodan Electronics Hub",
    price: 249,
    oldPrice: 279,
    image: "/products/smartphone.jpg",
    slug: "android-smartphone-128gb",
  },
  {
    id: "p2",
    name: "Cotton Hoodie",
    nameSo: "Hoodie Suuf Ah",
    shop: "Bakaara Fashion House",
    price: 28,
    oldPrice: 35,
    image: "/products/clothing-set.jpg",
    slug: "cotton-hoodie-fashion",
  },
  {
    id: "p3",
    name: "Three Seat Fabric Sofa",
    nameSo: "Fadhiga Saddex Qof",
    shop: "Hodan Home Furniture",
    price: 420,
    oldPrice: null,
    image: "/products/sofa.jpg",
    slug: "three-seat-fabric-sofa",
  },
  {
    id: "p4",
    name: "Wireless Headphones",
    nameSo: "Sameecado Wireless Ah",
    shop: "Hodan Electronics Hub",
    price: 39.99,
    oldPrice: 49.99,
    image: "/products/wireless-headphones.jpg",
    slug: "wireless-headphones-hub",
  },
  {
    id: "p5",
    name: "Fresh Somali Bananas (1kg)",
    nameSo: "Muus Cusub Oo Soomaali Ah (1kg)",
    shop: "Bakaara Fresh Supermarket",
    price: 2.5,
    oldPrice: 3.0,
    image: "/products/trending/bananas.jpg",
    slug: "fresh-somali-bananas",
  },
];

const DEFAULT_SHOPS: ShopCardData[] = [];

export default function HomePage() {
  const lang = useLanguageStore((state) => state.lang);
  const [products, setProducts] = useState<Array<(typeof DEFAULT_PRODUCTS)[number] & {
    variantId?: string;
    shopId?: string;
    branchId?: string;
    branchName?: string;
  }>>([]);
  const [shops, setShops] = useState<ShopCardData[]>(DEFAULT_SHOPS);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    // 1. Fetch products
    fetch("/api/marketplace/products?limit=100")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const mapped = data.products
            .filter((p: any) => p.defaultVariantId && p.defaultBranchId)
            .map((p: any) => ({
              id: p.id,
              variantId: p.defaultVariantId,
              shopId: p.shopId,
              branchId: p.defaultBranchId,
              branchName: p.defaultBranchName || "Main Branch",
              name: p.nameEn,
              nameSo: p.nameSo,
              shop: p.shop?.name || "Verified Merchant",
              price: p.minPrice || p.variants?.[0]?.price || 0,
              oldPrice: p.variants?.[0]?.compareAtPrice || null,
              image: p.primaryImage || p.images?.[0]?.fileUrl || "/products/smartphone.jpg",
              slug: p.slug,
              categorySlug: p.category?.slug || "other",
            }));
          const mixed: typeof mapped = [];
          const seenCategories = new Set<string>();
          for (const product of mapped) {
            if (!seenCategories.has(product.categorySlug)) {
              seenCategories.add(product.categorySlug);
              mixed.push(product);
            }
          }
          for (const product of mapped) {
            if (mixed.length >= 10) break;
            if (!mixed.some((item: { id: string }) => item.id === product.id)) mixed.push(product);
          }
          setProducts(mixed.slice(0, 10));
        }
      })
      .catch(() => {});

    // 2. Fetch shops
    fetch("/api/marketplace/shops?limit=24")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.shops) && data.shops.length > 0) {
          setShops(data.shops);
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
        <section className="overflow-hidden rounded-[24px] bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] min-h-[440px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-14 gap-10 shadow-sm transition-colors duration-200">
          {/* Left Text & Actions */}
          <div className="max-w-2xl space-y-5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#171717] dark:text-white tracking-normal flex flex-col gap-2 leading-[1.2]">
              {lang === "en" ? (
                <>
                  <span className="block leading-[1.2]">A world where you find</span>
                  <span className="block leading-[1.2] text-[#03045E] dark:text-[#E1EAFF]">
                    everything you need,
                  </span>
                  <span className="block leading-[1.2]">right in your hands.</span>
                </>
              ) : (
                <>
                  <span className="block leading-[1.2]">Duni aad wax walba</span>
                  <span className="block leading-[1.2] text-[#03045E] dark:text-[#E1EAFF]">
                    ka heli karto,
                  </span>
                  <span className="block leading-[1.2]">oo gacantaada ku jirta.</span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-[17px] text-[#6B7280] dark:text-[#9A9FA5] font-normal leading-[1.65] tracking-normal max-w-xl">
              {lang === "en" ? (
                <>
                  Shop electronics, fashion, furniture, groceries, and daily essentials from verified Somali merchants with same-day delivery by{" "}
                  <strong className="text-[#171717] dark:text-white font-bold">Anzaloti-Delivery</strong>.
                </>
              ) : (
                <>
                  Ka iibso elektaroonig, dhar, alaabta guriga, raashin, iyo waxyaabaha maalinlaha ah ee ganacsatada la hubiyay, adoo helaya gaarsiin degdeg ah oo{" "}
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
                className="px-6 py-3.5 bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] hover:bg-[#CCCBD0] dark:hover:bg-[#3D3D3D] text-[#171717] dark:text-white font-bold rounded-xl text-sm transition-all flex items-center gap-2"
              >
                <Truck aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                <span>{lang === "en" ? "Track Delivery" : "Raac Gaarsiinta"}</span>
              </Link>
              <Link
                href="/register/vendor"
                className="px-6 py-3.5 bg-[#EFF4FF] dark:bg-[#242424] hover:bg-[#E1EAFF] dark:hover:bg-[#3D3D3D] text-[#03045E] dark:text-[#E1EAFF] border border-[#03045E]/25 dark:border-[#3D3D3D] font-bold rounded-xl text-sm transition-all flex items-center gap-2"
              >
                <Store aria-hidden="true" className="w-[16px] h-[16px]" />
                <span>{lang === "en" ? "Become a Merchant" : "Noqo Ganacsade"}</span>
              </Link>
            </div>

            {/* Quick Trust Row */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm font-semibold text-[#6B7280] dark:text-[#9A9FA5]">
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
          <div className="w-full lg:w-[450px] shrink-0 bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] p-6 shadow-sm space-y-4">
            <div className="pb-3.5 border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
              <h3 className="font-black text-base sm:text-lg text-[#171717] dark:text-white tracking-normal leading-snug">
                {lang === "en" ? "Why Shop on Anzaloti" : "Maxaad U Dooranaysaa Anzaloti"}
              </h3>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1 leading-relaxed">
                {lang === "en"
                  ? "Somali commerce with rapid doorstep logistics"
                  : "Ganacsi la hubo & gaarsiin degdeg ah oo albaabkaaga timaada"}
              </p>
            </div>

            {/* 3 Clean Feature Tiles */}
            <div className="space-y-3">
              {/* 1. Fleet */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0]/80 dark:border-[#3D3D3D] transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#03045E] text-white flex items-center justify-center shrink-0">
                  <Truck aria-hidden="true" className="w-[20px] h-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                    Anzaloti-Delivery Fleet
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Live GPS tracking across motorbikes, cars & bajaj with 4-digit doorstep security OTP handover."
                      : "Raacitaanka tooska ah ee mootooyinka, baabuurta iyo bajaajta oo wata lambarka sirta ah ee OTP albaabka."}
                  </p>
                </div>
              </div>

              {/* 2. Escrow */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0]/80 dark:border-[#3D3D3D] transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#34BF87] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck aria-hidden="true" className="w-[20px] h-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                    {lang === "en" ? "100% Escrow Protection" : "100% Ilaalinta Lacagta"}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Pay via EVC Plus, ZAAD, or SAHAL. Merchant receives funds only after your in-person inspection."
                      : "Ku bixi EVC Plus, ZAAD, ama SAHAL. Ganacsaduhu wuxuu lacagta helayaa markaad badeecadaada gacanta ku hubiso."}
                  </p>
                </div>
              </div>

              {/* 3. Verified Somali Merchants */}
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0]/80 dark:border-[#3D3D3D] transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#FE974A] text-white flex items-center justify-center shrink-0">
                  <Award aria-hidden="true" className="w-[20px] h-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                    {lang === "en" ? "Verified Somali Merchants" : "Ganacsato Soomaaliyeed oo La Hubiyay"}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed mt-1">
                    {lang === "en"
                      ? "Direct from certified Mogadishu & Hargeisa retailers, farmer cooperatives, and brand stores."
                      : "Toos uga soo iibso dukaamada Muqdisho & Hargeysa, iskaashatooyinka beeraha iyo xarumaha sumadaha leh."}
                  </p>
                </div>
              </div>
            </div>

            {/* Card Bottom Trust Stats Strip */}
            <div className="pt-3 border-t border-[#CCCBD0] dark:border-[#3D3D3D] grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
                <div className="text-xs sm:text-sm font-black text-[#03045E] dark:text-[#E1EAFF]">
                  {lang === "en" ? "Same day" : "Maanta"}
                </div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                  {lang === "en" ? "Delivery" : "Gaarsiin"}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
                <div className="text-xs sm:text-sm font-black text-[#34BF87]">{lang === "en" ? "Verified" : "La Hubiyay"}</div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                  {lang === "en" ? "Stores" : "Dukaamo"}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
                <div className="text-xs sm:text-sm font-black text-[#FE974A]">{lang === "en" ? "Escrow" : "Escrow"}</div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                  {lang === "en" ? "Checkout" : "Lacag bixin"}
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
                {lang === "en" ? "Trending Marketplace Items" : "Badeecooyinka Ugu Caansan Suuqa"}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                {lang === "en"
                  ? "Electronics, fashion, furniture, groceries, and daily essentials from verified shops"
                  : "Elektaroonig, dhar, alaabta guriga, raashin, iyo waxyaabaha maalinlaha ah ee dukaamada la hubiyay"}
              </p>
            </div>
            <Link
              href="/search"
              className="text-xs sm:text-sm font-bold text-[#03045E] dark:text-[#E1EAFF] hover:underline flex items-center gap-1"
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
                <div className="media-frame relative w-full aspect-square rounded-2xl mb-3 overflow-hidden">
                  <Link href={`/product/${p.slug || p.id}`} className="absolute inset-0">
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                      className="object-cover object-center group-hover:scale-105 transition duration-300"
                    />
                  </Link>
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
                    className="absolute top-2.5 right-2.5 p-2 bg-white dark:bg-[#242424] hover:bg-[rgba(255,71,71,0.12)] dark:hover:bg-[rgba(255,71,71,0.12)] text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#FF4747] rounded-full shadow-sm transition"
                  >
                    <Heart size={16} aria-hidden="true" className="inline-block align-text-bottom" />
                  </button>
                </div>

                <div>
                  <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] block truncate font-medium">{p.shop}</span>
                  <Link
                    href={`/product/${p.slug || p.id}`}
                    className="font-bold text-sm text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] transition line-clamp-2 leading-snug mt-0.5 block"
                  >
                    {lang === "so" && p.nameSo ? p.nameSo : p.name}
                  </Link>

                  <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-[#03045E] dark:text-[#E1EAFF]">
                        ${p.price.toFixed(2)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-xs line-through text-[#6B7280] dark:text-[#9A9FA5]">
                          ${p.oldPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => {
                      try {
                        if (!p.variantId || !p.shopId || !p.branchId) return;
                        const stored = localStorage.getItem("anzaloti_checkout_items");
                        let list = stored ? JSON.parse(stored) : [];
                        const existing = list.find((i: any) => i.productVariantId === p.variantId);
                        if (existing) {
                          existing.quantity += 1;
                        } else {
                          list.push({
                            productVariantId: p.variantId,
                            shopId: p.shopId,
                            shopName: p.shop,
                            branchId: p.branchId,
                            branchName: p.branchName || "Main Branch",
                            productName: p.name,
                            productImage: p.image,
                            sku: `SKU-${p.variantId.slice(-6).toUpperCase()}`,
                            quantity: 1,
                            unitPrice: p.price,
                            deliveryMethod: "Anzaloti-Delivery",
                          });
                        }
                        localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
                        window.dispatchEvent(new Event("anzaloti-cart-updated"));
                      } catch {}
                    }}
                    className="mt-3 w-full py-2.5 bg-[#EFF4FF] dark:bg-[#03045E]/20 hover:bg-[#03045E] dark:hover:bg-[#03045E] text-[#03045E] dark:text-[#E1EAFF] hover:text-white dark:hover:text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
                {lang === "en" ? "Verified Somali Stores" : "Dukaamada Soomaaliyeed ee La Hubiyay"}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                {lang === "en"
                  ? "Approved retailers with branch coverage and doorstep delivery"
                  : "Dukaamo la ansixiyay oo leh laamo iyo gaarsiin albaabka"}
              </p>
            </div>
            <Link
              href="/shops"
              className="text-xs sm:text-sm font-bold text-[#03045E] dark:text-[#E1EAFF] hover:underline flex items-center gap-1"
            >
              <span>{lang === "en" ? "Explore All Shops" : "Sahmi Dhammaan"}</span>
              <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} lang={lang} />
            ))}
          </div>
        </section>
      </main>

      {/* 6. BRAND FOOTER */}
      <AuthFooter />
    </div>
  );
}
