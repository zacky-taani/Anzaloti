"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  ArrowRight,
  Store,
} from "lucide-react";

function SearchContent() {
  const searchParams = useSearchParams();
  const queryParam = searchParams.get("q") || "";

  const [lang, setLang] = useState<"en" | "so">("en");
  const [query, setQuery] = useState(queryParam);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(100);

  useEffect(() => {
    if (queryParam) {
      setQuery(queryParam);
      handleSearch(queryParam);
    }
  }, [queryParam]);

  async function handleSearch(term: string) {
    if (!term.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace/products?search=${encodeURIComponent(term)}`);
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
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    handleSearch(query);
  }

  const filtered = products.filter((p) => (p.minPrice || 0) <= maxPrice);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Search Input Bar */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
          <form onSubmit={onSearchSubmit} className="flex items-center gap-3">
            <div className="flex items-center gap-3 bg-[#F4F5F7] px-4 py-3 rounded-2xl border border-[#CCCBD0] flex-1">
              <Search className="w-5 h-5 text-[#6B7280]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Search products, groceries, fresh fruits, vegetables, camel milk..."
                    : "Raadi badeecooyinka, raashinka, khudaarta, caanaha..."
                }
                className="w-full bg-transparent text-sm text-[#171717] outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-3.5 bg-[#2F4EFF] hover:bg-[#253ecb] text-white font-bold rounded-2xl text-sm transition shadow-md shadow-[#2F4EFF]/20"
            >
              {lang === "en" ? "Search" : "Raadi"}
            </button>
          </form>
        </div>

        {/* Results Overview */}
        <div className="flex items-center justify-between pb-4 border-b border-[#CCCBD0]/60">
          <div>
            <h2 className="text-xl font-black text-[#171717]">
              {query ? (
                <span>
                  {lang === "en" ? "Search Results for" : "Natiijada Raadinta ee"} &ldquo;{query}&rdquo;
                </span>
              ) : (
                <span>{lang === "en" ? "Search Products" : "Raadi Badeecooyinka"}</span>
              )}
            </h2>
            <span className="text-xs text-[#6B7280]">
              {filtered.length} {lang === "en" ? "items found" : "badeeco ayaa la helay"}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-[#CCCBD0] font-semibold text-xs">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "en" ? "bg-[#2F4EFF] text-white" : "text-[#171717]"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("so")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "so" ? "bg-[#2F4EFF] text-white" : "text-[#171717]"
              }`}
            >
              SO
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="p-16 text-center">
            <div className="w-10 h-10 border-4 border-[#2F4EFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <span className="text-xs text-[#6B7280]">Searching marketplace...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-[#CCCBD0]/60">
            <ShoppingBag className="w-12 h-12 text-[#6B7280] mx-auto mb-3 opacity-40" />
            <h3 className="font-bold text-base text-[#171717] mb-1">
              {lang === "en" ? "No products found" : "Badeecooyin lama helin"}
            </h3>
            <p className="text-xs text-[#6B7280] max-w-md mx-auto">
              {lang === "en"
                ? "Try searching for banana, milk, mango, apple, or organic vegetables."
                : "Isku day inaad raadiso muus, caano, cambe, tufaax ama khudaar dabiici ah."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.slug || p.id}`}
                className="group bg-white rounded-2xl border border-[#CCCBD0]/70 p-4 hover:shadow-lg hover:border-[#2F4EFF]/50 transition-all transform hover:-translate-y-1 flex flex-col justify-between"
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
                  <span className="text-[10px] text-[#6B7280] block truncate">{p.shop?.name}</span>
                  <h3 className="font-bold text-xs sm:text-sm text-[#171717] group-hover:text-[#2F4EFF] transition line-clamp-2 leading-snug mt-0.5">
                    {lang === "en" ? p.nameEn : p.nameSo || p.nameEn}
                  </h3>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-base font-black text-[#2F4EFF]">
                      ${p.minPrice ? p.minPrice.toFixed(2) : "0.00"}
                    </span>
                    <span className="text-[11px] font-bold text-[#6B7280]">View</span>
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
        <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
          <AuthHeader />
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="w-8 h-8 border-4 border-[#2F4EFF] border-t-transparent rounded-full animate-spin" />
          </div>
          <AuthFooter />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
