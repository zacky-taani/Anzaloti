"use client";

import { useState, useEffect, Suspense, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import CategorySelect from "@/components/ui/CategorySelect";
import { useLanguageStore } from "@/lib/i18n";
import {
  Search,
  PackageSearch,
  SlidersHorizontal,
  ArrowRight,
  Store,
  LoaderCircle,
} from "lucide-react";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryParam = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category") || "";

  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [query, setQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(1000);

  const handleSearch = useCallback(async (term: string, cat: string) => {
    setLoading(true);
    try {
      const qParams = new URLSearchParams();
      if (term.trim()) qParams.set("search", term.trim());
      if (cat.trim() && cat !== "all") qParams.set("category", cat.trim());

      const res = await fetch(`/api/marketplace/products?${qParams.toString()}`);
      const data = await res.json();
      if (data.success && data.products) {
        setProducts(data.products);
      } else {
        setProducts([]);
      }
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setQuery(queryParam);
    setSelectedCategory(categoryParam);
    handleSearch(queryParam, categoryParam);
  }, [queryParam, categoryParam, handleSearch]);

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory.trim() && selectedCategory !== "all") params.set("category", selectedCategory.trim());
    router.push(`/search?${params.toString()}`);
    handleSearch(query, selectedCategory);
  }

  function handleCategoryFilter(catVal: string) {
    setSelectedCategory(catVal);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (catVal.trim() && catVal !== "all") params.set("category", catVal.trim());
    router.push(`/search?${params.toString()}`);
    handleSearch(query, catVal);
  }

  const filtered = products.filter((p) => (p.minPrice || 0) <= maxPrice);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-black text-[#171717] dark:text-white font-sans transition-colors duration-150">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Search Input Bar */}
        <div className="bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-6 sm:p-8 shadow-sm">
          <form onSubmit={onSearchSubmit} className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="flex items-center gap-3 bg-[#F4F5F7] dark:bg-[#1E1E1E] px-4 py-3 rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] flex-1">
              <Search aria-hidden="true" className="w-[20px] h-[20px] text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Search electronics, fashion, furniture, groceries..."
                    : "Raadi elektaroonig, dhar, alaabta guriga, raashin..."
                }
                className="w-full bg-transparent text-sm text-[#171717] dark:text-white outline-none placeholder:text-[#6B7280] dark:placeholder:text-[#9A9FA5]"
              />
            </div>
            <div className="w-full md:w-60">
              <CategorySelect
                allowAll
                allLabel="All Categories / Dhammaan"
                valueKey="slug"
                value={selectedCategory}
                onChange={(val) => handleCategoryFilter(val)}
                className="h-12 !rounded-2xl"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-2xl text-sm transition shadow-md shadow-[#03045E]/20"
            >
              {lang === "en" ? "Search" : "Raadi"}
            </button>
          </form>
        </div>

        {/* Results Overview */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#CCCBD0]/60 dark:border-[#3D3D3D]">
          <div>
            <h2 className="text-xl font-black text-[#171717] dark:text-white">
              {query ? (
                <span>
                  {lang === "en" ? "Search Results for" : "Natiijada Raadinta ee"} &ldquo;{query}&rdquo;
                </span>
              ) : selectedCategory ? (
                <span>
                  {lang === "en" ? "Category: " : "Qaybta: "} {selectedCategory}
                </span>
              ) : (
                <span>{lang === "en" ? "All Products" : "Dhammaan Badeecooyinka"}</span>
              )}
            </h2>
            <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">
              {filtered.length} {lang === "en" ? "items found" : "badeeco ayaa la helay"}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-white dark:bg-[#242424] px-2.5 py-1 rounded-full border border-[#CCCBD0] dark:border-[#3D3D3D] font-semibold text-xs">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717] dark:text-white"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("so")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717] dark:text-white"
              }`}
            >
              SO
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="p-16 text-center">
            <LoaderCircle size={32} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-[var(--icon-primary)] mx-auto mb-3" />
            <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Searching marketplace..." : "Waxaa la baarayaa suuqa..."}
            </span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-[#242424] rounded-3xl p-16 text-center border border-[#CCCBD0]/60 dark:border-[#3D3D3D]">
            <PackageSearch aria-hidden="true" className="w-[32px] h-[32px] text-[var(--text-muted)] mx-auto mb-3 opacity-40" />
            <h3 className="font-bold text-base text-[#171717] dark:text-white mb-1">
              {lang === "en" ? "No products found" : "Badeecooyin lama helin"}
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] max-w-md mx-auto">
              {lang === "en"
                ? "Try searching for electronics, fashion, groceries, or select another category."
                : "Isku day inaad raadiso elektaroonig, dhar, raashin, ama dooro qayb kale."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.slug || p.id}`}
                className="group bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-4 hover:shadow-lg hover:border-[#03045E]/50 transition-all transform hover:-translate-y-1 flex flex-col justify-between"
              >
                <div className="media-frame relative w-full aspect-square rounded-xl mb-3 overflow-hidden">
                  <Image
                    src={p.primaryImage || "/placeholder-product.png"}
                    alt={p.nameEn}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover object-center group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5] block truncate">{p.shop?.name}</span>
                  <h3 className="font-bold text-xs sm:text-sm text-[#171717] dark:text-white group-hover:text-[#03045E] transition line-clamp-2 leading-snug mt-0.5">
                    {lang === "en" ? p.nameEn : p.nameSo || p.nameEn}
                  </h3>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-base font-black text-[#03045E]">
                      ${p.minPrice ? p.minPrice.toFixed(2) : "0.00"}
                    </span>
                    <span className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5] flex items-center gap-1">
                      <Store aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                      <span className="truncate max-w-[80px]">{p.shop?.name}</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <AuthFooter />
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-black">
          <AuthHeader />
          <div className="flex-1 flex items-center justify-center p-12">
            <LoaderCircle size={32} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
          </div>
          <AuthFooter />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
