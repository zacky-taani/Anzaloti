"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import ShopCard, { type ShopCardData } from "@/components/marketplace/ShopCard";
import { useLanguageStore } from "@/lib/i18n";
import { ArrowRight, Search } from "lucide-react";

export default function VendorsDirectoryPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [search, setSearch] = useState("");
  const [vendors, setVendors] = useState<ShopCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchShops() {
      try {
        const res = await fetch("/api/marketplace/shops");
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.shops)) {
          setVendors(data.shops);
        }
      } catch {
        if (!cancelled) setVendors([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchShops();
    return () => {
      cancelled = true;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const filtered = vendors.filter((shop) => {
    if (!query) return true;
    return [shop.name, shop.location, shop.city, shop.category, shop.description]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5F7] font-sans text-[#171717] transition-colors duration-200 dark:bg-black dark:text-[#FFFFFF]">
      <AuthHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl border border-[#CCCBD0]/60 bg-white p-8 shadow-sm dark:border-[#3D3D3D] dark:bg-[#242424] md:flex-row md:items-center md:justify-between sm:p-10">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-[#171717] dark:text-white sm:text-4xl">
              {lang === "en" ? "Shops" : "Dukaamada"}
            </h1>
            <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#9A9FA5] sm:text-base">
              {lang === "en"
                ? "Visit a verified shop, browse its products, and place an order for delivery or pickup."
                : "Booqo dukaan la hubiyay, eeg badeecooyinkiisa, kadibna dalbo gaarsiin ama qaadasho."}
            </p>
          </div>
          <Link
            href="/register/vendor"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#03045E] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#020344]"
          >
            <span>{lang === "en" ? "Apply as a Merchant" : "Ka mid noqo Ganacsatada"}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex max-w-md items-center gap-3 rounded-2xl border border-[#CCCBD0] bg-white px-5 py-3.5 shadow-xs transition focus-within:border-[#03045E] dark:border-[#3D3D3D] dark:bg-[#242424] dark:focus-within:border-[#E1EAFF]">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-[#6B7280] dark:text-[#9A9FA5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === "en" ? "Search shops by name or city..." : "Raadi dukaamada magaca ama magaalada..."}
            className="w-full bg-transparent text-sm text-[#171717] outline-none placeholder:text-[#9A9FA5] dark:text-white"
          />
        </div>

        {loading ? (
          <p className="text-sm font-semibold text-[#6B7280]">{lang === "en" ? "Loading shops..." : "Dukaamada waa la soo rarayaa..."}</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#CCCBD0] bg-white p-10 text-center dark:border-[#3D3D3D] dark:bg-[#242424]">
            <p className="font-bold text-[#171717] dark:text-white">
              {lang === "en" ? "No shops match this search." : "Dukaan u dhigma raadintan lama helin."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((shop) => (
              <ShopCard key={shop.id} shop={shop} lang={lang} />
            ))}
          </div>
        )}
      </main>

      <AuthFooter />
    </div>
  );
}
