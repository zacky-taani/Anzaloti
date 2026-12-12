"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Filter,
  PackageOpen,
  SlidersHorizontal,
  LoaderCircle,
} from "lucide-react";

export default function CategoryProductsPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [categoryName, setCategoryName] = useState({ en: "Category", so: "Qaybta" });
  const [sort, setSort] = useState("latest");
  const [maxPrice, setMaxPrice] = useState<number>(100);

  const formatSlugName = useCallback(() => {
    const names: Record<string, { en: string; so: string }> = {
      "electronics-mobile": { en: "Electronics & Mobile Phones", so: "Elektarooniga & Taleefannada" },
      "home-living": { en: "Home, Kitchen & Living", so: "Guryaha & Jikada" },
      "fashion-clothing": { en: "Fashion & Somali Wear", so: "Dharka & Hidaha Soomaaliyeed" },
      "beauty-fragrance": { en: "Health, Beauty & Fragrance", so: "Caafimaadka & Quruxda" },
      industrial: { en: "Industrial & Hardware", so: "Qalabka Warshadaha & Farsamada" },
      "office-products": { en: "Office Products & Furniture", so: "Qalabka Xafiisyada" },
      "groceries-produce": { en: "Fresh Groceries & Produce", so: "Khudaarta & Raashinka Cusub" },
      fruits: { en: "Fresh Fruits & Bananas", so: "Miraha & Muuska" },
      vegetables: { en: "Fresh Produce & Groceries", so: "Khudaarta Beeraha" },
      dairy: { en: "Camel Milk & Dairy", so: "Caano Geel & Caano" },
      meat: { en: "Meat & Poultry", so: "Hilibka & Digaagga" },
      "coffee-tea": { en: "Coffee, Tea & Spices", so: "Bunka, Shaaha & Xawaashka" },
      "cake-milk": { en: "Bakery, Cakes & Snacks", so: "Keega, Rootiga & Cunto Fudud" },
    };
    const match = names[slug];
    if (match) {
      setCategoryName(match);
    } else {
      const title = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      setCategoryName({ en: title, so: title });
    }
  }, [slug]);

  const setupDemoCategory = useCallback(() => {
    formatSlugName();
    const productsByCategory: Record<string, any[]> = {
      "electronics-mobile": [
        { id: "demo-headphones", nameEn: "Wireless Headphones", nameSo: "Sameecado Wireless ah", minPrice: 29.99, primaryImage: "/categories/electronics.png", slug: "wireless-headphones", shop: { name: "Anzaloti Electronics" } },
        { id: "demo-camera", nameEn: "Digital Camera", nameSo: "Kaamiro Dijitaal ah", minPrice: 149.99, primaryImage: "/categories/electronics.png", slug: "digital-camera", shop: { name: "Anzaloti Electronics" } },
        { id: "demo-charger", nameEn: "USB-C Fast Charger", nameSo: "Charger USB-C Degdeg ah", minPrice: 14.99, primaryImage: "/categories/electronics.png", slug: "usb-c-fast-charger", shop: { name: "Anzaloti Electronics" } },
      ],
      "home-living": [
        { id: "demo-cookware", nameEn: "Stainless Steel Cookware Set", nameSo: "Qalabka Karinta Birta Ah", minPrice: 59.99, primaryImage: "/categories/home-kitchen.png", slug: "stainless-steel-cookware", shop: { name: "Anzaloti Home Store" } },
      ],
      "fashion-clothing": [
        { id: "demo-handbag", nameEn: "Classic Leather Handbag", nameSo: "Boorsada Maqaarka", minPrice: 39.99, primaryImage: "/categories/fashion.png", slug: "classic-leather-handbag", shop: { name: "Anzaloti Fashion" } },
      ],
      "beauty-fragrance": [
        { id: "demo-skincare", nameEn: "Natural Skin Care Set", nameSo: "Xirmada Daryeelka Maqaarka", minPrice: 24.99, primaryImage: "/categories/skin-care.png", slug: "natural-skin-care-set", shop: { name: "Anzaloti Beauty" } },
      ],
      industrial: [
        { id: "demo-drill", nameEn: "Cordless Power Drill", nameSo: "Mashiinka Daloolinta Korontada", minPrice: 89.99, primaryImage: "/categories/industrial.png", slug: "cordless-power-drill", shop: { name: "Anzaloti Industrial" } },
      ],
      "office-products": [
        { id: "demo-desk", nameEn: "Ergonomic Office Desk Set", nameSo: "Qalabka Miiska Xafiiska", minPrice: 129.99, primaryImage: "/categories/office-products.png", slug: "ergonomic-office-desk-set", shop: { name: "Anzaloti Office" } },
      ],
    };
    setProducts(productsByCategory[slug] || [
      { id: "prod_demo_1", nameEn: "Fresh Somali Bananas (1kg)", nameSo: "Muus Cusub Oo Soomaali Ah (1kg)", minPrice: 2.5, primaryImage: "/products/trending/bananas.jpg", slug: "fresh-somali-bananas", shop: { name: "Bakaara Fresh Supermarket" } },
      { id: "prod_demo_2", nameEn: "Somali Camel Milk (1L Pure)", nameSo: "Caano Geel Oo Saafi Ah (1L)", minPrice: 4.0, primaryImage: "/products/trending/camel-milk.jpg", slug: "somali-camel-milk", shop: { name: "Dalsan Organic Groceries" } },
    ]);
  }, [formatSlugName, slug]);

  const fetchCategoryProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace/products?category=${slug}&sort=${sort}`);
      const data = await res.json();
      if (data.success && data.products) {
        setProducts(data.products);
        if (data.products[0]?.category) {
          setCategoryName({
            en: data.products[0].category.nameEn,
            so: data.products[0].category.nameSo,
          });
        } else {
          formatSlugName();
        }
      } else {
        setupDemoCategory();
      }
    } catch {
      setupDemoCategory();
    } finally {
      setLoading(false);
    }
  }, [slug, sort, formatSlugName, setupDemoCategory]);

  useEffect(() => {
    if (slug) fetchCategoryProducts();
  }, [slug, fetchCategoryProducts]);

  const filteredProducts = products.filter((p) => (p.minPrice || 0) <= maxPrice);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Breadcrumb & Language Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#CCCBD0]/60 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B7280] mb-1">
              <Link href="/" className="hover:text-[#03045E] transition">
                {lang === "en" ? "Marketplace" : "Suuqa"}
              </Link>
              <span>/</span>
              <span className="text-[#171717] font-bold">
                {lang === "en" ? categoryName.en : categoryName.so}
              </span>
            </div>
            <h1 className="text-3xl font-black text-[#171717] tracking-tight">
              {lang === "en" ? categoryName.en : categoryName.so}
            </h1>
          </div>

          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-[#CCCBD0] self-start sm:self-auto text-xs font-semibold shadow-xs">
            <span className="text-[#6B7280]">Language:</span>
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-full transition ${
                lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717]"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("so")}
              className={`px-2.5 py-1 rounded-full transition ${
                lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717]"
              }`}
            >
              SO
            </button>
          </div>
        </div>

        {/* Filter and Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar Filters */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-sm space-y-6">
              <h3 className="font-black text-base text-[#171717] flex items-center gap-2 pb-3 border-b border-[#CCCBD0]/40">
                <SlidersHorizontal aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                {lang === "en" ? "Filters" : "Kala Shaandhee"}
              </h3>

              {/* Price Filter */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-[#171717] mb-2">
                  <span>{lang === "en" ? "Max Price:" : "Kharashka Ugu Sareeya:"}</span>
                  <span className="text-[#03045E] font-black">${maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="200"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#03045E] cursor-pointer"
                />
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-2">
                  {lang === "en" ? "Sort By" : "Isku Dubarid"}
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCCBD0] text-xs font-medium outline-none focus:border-[#03045E] bg-white"
                >
                  <option value="latest">Latest Arrivals (Ugu Cusub)</option>
                  <option value="oldest">Featured First (Kala Horreysii)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Product Grid */}
          <div className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className="p-16 text-center">
                <LoaderCircle size={32} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-[var(--icon-primary)] mx-auto mb-3" />
                <span className="text-xs text-[#6B7280]">Loading products...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#CCCBD0]/60">
                <PackageOpen aria-hidden="true" className="w-[32px] h-[32px] text-[var(--text-muted)] mx-auto mb-3 opacity-40" />
                <h3 className="font-bold text-base text-[#171717] mb-1">
                  {lang === "en" ? "No products found" : "Badeecooyin lama helin"}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {lang === "en"
                    ? "Try adjusting your price filter or check back later."
                    : "Isku day inaad beddesho shaandhada ama dib u soo noqo mar dambe."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug || p.id}`}
                    className="group bg-white rounded-2xl border border-[#CCCBD0]/70 p-4 hover:shadow-lg hover:border-[#03045E]/50 transition-all transform hover:-translate-y-1 flex flex-col justify-between"
                  >
                    <div className="w-full aspect-square bg-[#EFF4FF] rounded-xl mb-3 flex items-center justify-center overflow-hidden p-4">
                      <Image
                        src={p.primaryImage || "/placeholder-product.png"}
                        alt={p.nameEn}
                        width={400}
                        height={400}
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#6B7280] block truncate">
                        {p.shop?.name}
                      </span>
                      <h3 className="font-bold text-xs sm:text-sm text-[#171717] group-hover:text-[#03045E] transition line-clamp-2 leading-snug mt-0.5">
                        {lang === "en" ? p.nameEn : p.nameSo || p.nameEn}
                      </h3>
                      <div className="mt-3 flex items-baseline justify-between">
                        <span className="text-base font-black text-[#03045E]">
                          ${p.minPrice ? p.minPrice.toFixed(2) : "0.00"}
                        </span>
                        <span className="text-[11px] font-bold text-[#6B7280]">
                          {lang === "en" ? "View" : "Eeg"}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
