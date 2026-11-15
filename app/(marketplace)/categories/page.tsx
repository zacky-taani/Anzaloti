"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  Layers,
  ArrowRight,
  Package,
  Search,
  ShoppingBag,
} from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  nameSo?: string;
  slug: string;
  description?: string;
  icon?: string;
  productCount?: number;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: "c1", name: "Fresh Produce & Groceries", nameSo: "Khudaarta & Raashinka", slug: "vegetables", icon: "🥦", productCount: 48 },
  { id: "c2", name: "Camel Milk & Dairy", nameSo: "Caano Geel & Caano", slug: "dairy", icon: "🥛", productCount: 24 },
  { id: "c3", name: "Fresh Fruits & Bananas", nameSo: "Miraha & Muuska", slug: "fruits", icon: "🍌", productCount: 35 },
  { id: "c4", name: "Meat & Poultry", nameSo: "Hilibka & Digaagga", slug: "meat", icon: "🥩", productCount: 19 },
  { id: "c5", name: "Coffee, Tea & Spices", nameSo: "Bunka, Shaaha & Xawaashka", slug: "coffee-tea", icon: "☕", productCount: 27 },
  { id: "c6", name: "Bakery, Cakes & Snacks", nameSo: "Keega, Rootiga & Cunto Fudud", slug: "cake-milk", icon: "🍰", productCount: 16 },
  { id: "c7", name: "Electronics & Mobile Phones", nameSo: "Elektarooniga & Taleefannada", slug: "electronics-mobile", icon: "📱", productCount: 42 },
  { id: "c8", name: "Fashion & Somali Traditional Wear", nameSo: "Dharka & Hidaha Soomaalida", slug: "fashion-clothing", icon: "👗", productCount: 31 },
];

export default function CategoriesPage() {
  const [lang, setLang] = useState<"en" | "so">("en");
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("anzaloti_lang");
      if (savedLang === "so" || savedLang === "en") setLang(savedLang);
    } catch {}

    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const mapped = data.categories.map((c: any) => ({
            id: c.id,
            name: c.nameEn || c.name,
            nameSo: c.nameSo,
            slug: c.slug,
            description: c.description || "Browse trusted multi-vendor products across Somalia.",
            icon: c.icon || "📦",
            productCount: c._count?.products || 12,
          }));
          setCategories(mapped);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.nameSo && c.nameSo.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] text-[#2F4EFF] flex items-center justify-center mx-auto shadow-xs">
            <Layers className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#171717] tracking-tight">
            {lang === "en" ? "Explore Product Categories" : "Baadh Qaybaha Badeecadaha"}
          </h1>
          <p className="text-sm text-[#6B7280]">
            {lang === "en"
              ? "Discover thousands of authentic items from verified Somali merchants across Mogadishu, Hargeisa, and beyond."
              : "Ka hel kumanaan alaab oo tayo sare leh oo ay bixiyaan ganacsatada Soomaaliyeed."}
          </p>

          {/* Search Bar */}
          <div className="relative max-w-md mx-auto pt-2">
            <Search className="w-5 h-5 text-[#6B7280] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === "en" ? "Search categories..." : "Raadi qaybaha..."}
              className="w-full pl-12 pr-4 py-3 bg-white border border-[#CCCBD0] rounded-2xl text-sm outline-none focus:border-[#2F4EFF] shadow-xs"
            />
          </div>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-6 shadow-xs hover:shadow-md hover:border-[#2F4EFF]/50 transition group flex flex-col justify-between"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] flex items-center justify-center text-3xl mb-4 group-hover:scale-105 transition">
                  {cat.icon}
                </div>
                <h3 className="text-base font-black text-[#171717] group-hover:text-[#2F4EFF] transition">
                  {lang === "so" && cat.nameSo ? cat.nameSo : cat.name}
                </h3>
                {cat.nameSo && lang === "en" && (
                  <span className="text-xs text-[#6B7280] block mt-0.5">{cat.nameSo}</span>
                )}
                <p className="text-xs text-[#6B7280] mt-2 line-clamp-2">
                  {cat.description || "Authentic Somali marketplace catalog with fast doorstep delivery."}
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-[#CCCBD0]/40 flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B7280]">
                  {cat.productCount} {lang === "en" ? "products" : "alaab"}
                </span>
                <span className="text-xs font-bold text-[#2F4EFF] flex items-center gap-1 group-hover:translate-x-1 transition">
                  <span>Browse</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
