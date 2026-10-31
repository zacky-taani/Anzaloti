"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  Store,
  ShieldCheck,
  Star,
  MapPin,
  Package,
  ArrowRight,
  Sparkles,
  Search,
  CheckCircle2,
} from "lucide-react";

interface VendorProfile {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  category: string;
  location: string;
  branchesCount: number;
  productsCount: number;
  rating: number;
  reviewsCount: number;
  isVerified: boolean;
  isOfficialStore: boolean;
  isAnzalotiExpress: boolean;
}

const VENDORS: VendorProfile[] = [
  {
    id: "v1",
    name: "Bakaara Fresh Supermarket",
    slug: "bakaara-fresh",
    category: "Groceries & Fresh Produce",
    location: "Bakaara Market Center, Mogadishu",
    branchesCount: 3,
    productsCount: 42,
    rating: 4.9,
    reviewsCount: 128,
    isVerified: true,
    isOfficialStore: true,
    isAnzalotiExpress: true,
  },
  {
    id: "v2",
    name: "Dalsan Organic Farm",
    slug: "dalsan-organic",
    category: "Camel Milk & Organic Dairy",
    location: "Afgooye Agricultural Belt, Shabelle",
    branchesCount: 2,
    productsCount: 18,
    rating: 5.0,
    reviewsCount: 94,
    isVerified: true,
    isOfficialStore: true,
    isAnzalotiExpress: true,
  },
  {
    id: "v3",
    name: "Hodan Wholesale Mart",
    slug: "hodan-wholesale",
    category: "Dry Groceries, Rice & Flour",
    location: "Taleex Street, Hodan, Mogadishu",
    branchesCount: 2,
    productsCount: 35,
    rating: 4.8,
    reviewsCount: 76,
    isVerified: true,
    isOfficialStore: false,
    isAnzalotiExpress: true,
  },
  {
    id: "v4",
    name: "Wadajir Fruits & Greens",
    slug: "wadajir-fruits",
    category: "Selected Fruits & Vegetables",
    location: "Airport Road, Wadajir, Mogadishu",
    branchesCount: 1,
    productsCount: 24,
    rating: 4.7,
    reviewsCount: 52,
    isVerified: true,
    isOfficialStore: false,
    isAnzalotiExpress: false,
  },
];

export default function VendorsDirectoryPage() {
  const [lang, setLang] = useState<"en" | "so">("en");
  const [search, setSearch] = useState("");
  const [vendors, setVendors] = useState<VendorProfile[]>(VENDORS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("anzaloti_lang");
      if (savedLang === "so" || savedLang === "en") setLang(savedLang);
    } catch {}

    fetchShops();
  }, []);

  async function fetchShops() {
    try {
      const res = await fetch("/api/marketplace/shops");
      const data = await res.json();
      if (data.success && Array.isArray(data.shops) && data.shops.length > 0) {
        setVendors(data.shops);
      }
    } catch {
      // Keep initial fallback
    } finally {
      setLoading(false);
    }
  }

  const filtered = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.location.toLowerCase().includes(search.toLowerCase()) ||
      v.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Page Banner */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 sm:p-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#EFF4FF] text-[#2F4EFF] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === "en" ? "100% KYC Verified Merchants" : "Ganacsato La Xaqiijiyay"}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#171717] tracking-tight">
              {lang === "en" ? "Verified Vendor Directory" : "Dukaamada La Xaqiijiyay"}
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Browse certified local grocery stores, supermarkets, and camel dairy farms. Every seller complies with Anzaloti KYC verification and multi-branch order fulfillment standards."
                : "Sahmi dukaamada raashinka iyo beeraha caanaha ee shahaadiga ah ee u hoggaansan heerarka tayada Anzaloti."}
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-3 w-full md:w-auto">
            <Link
              href="/register/vendor"
              className="px-6 py-3.5 bg-[#34BF87] hover:bg-[#2eaa75] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition"
            >
              <span>{lang === "en" ? "Apply as a Merchant" : "Ka mid noqo Ganacsatada"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-3 bg-white px-5 py-3.5 rounded-2xl border border-[#CCCBD0] max-w-md shadow-xs focus-within:border-[#2F4EFF] transition">
          <Search className="w-5 h-5 text-[#6B7280] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "en"
                ? "Search stores by name, city zone, category..."
                : "Raadi dukaamada magaca, xaafadda..."
            }
            className="w-full bg-transparent text-sm text-[#171717] outline-none"
          />
        </div>

        {/* Vendors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((vendor) => (
            <div
              key={vendor.id}
              className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-6 sm:p-8 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-6 group"
            >
              <div className="space-y-4">
                {/* Header row with logo, name, badges */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] border border-[#CCCBD0]/50 flex items-center justify-center text-[#2F4EFF] font-black text-xl shadow-xs group-hover:scale-105 transition">
                      <Store className="w-7 h-7" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-[#171717] group-hover:text-[#2F4EFF] transition flex items-center gap-2">
                        <span>{vendor.name}</span>
                        {vendor.isVerified && (
                          <ShieldCheck className="w-4 h-4 text-[#34BF87] shrink-0" />
                        )}
                      </h2>
                      <span className="text-xs text-[#6B7280]">{vendor.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{vendor.rating.toFixed(1)}</span>
                    <span className="text-[#6B7280] text-[10px]">({vendor.reviewsCount})</span>
                  </div>
                </div>

                {/* Badges strip */}
                <div className="flex flex-wrap gap-2">
                  {vendor.isOfficialStore && (
                    <span className="bg-[#EFF4FF] text-[#2F4EFF] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      Official Store
                    </span>
                  )}
                  {vendor.isAnzalotiExpress && (
                    <span className="bg-emerald-50 text-[#34BF87] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      Anzaloti Express
                    </span>
                  )}
                  <span className="bg-gray-100 text-[#6B7280] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {vendor.branchesCount} {lang === "en" ? "Branches" : "Laamood"}
                  </span>
                  <span className="bg-gray-100 text-[#6B7280] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {vendor.productsCount} {lang === "en" ? "Products" : "Badeeco"}
                  </span>
                </div>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                  <MapPin className="w-3.5 h-3.5 text-[#2F4EFF] shrink-0" />
                  <span className="truncate">{vendor.location}</span>
                </div>
              </div>

              {/* Action */}
              <div className="pt-4 border-t border-[#CCCBD0]/40 flex items-center justify-between">
                <span className="text-xs text-[#6B7280] font-medium">
                  {lang === "en" ? "Doorstep & In-Store Pickup" : "Gaarsiin & Ka Qaadasho"}
                </span>
                <Link
                  href={`/shop/${vendor.slug}`}
                  className="px-5 py-2.5 bg-[#2F4EFF] hover:bg-[#253ecb] text-white font-bold rounded-xl text-xs flex items-center gap-2 transition shadow-sm"
                >
                  <span>{lang === "en" ? "Visit Store" : "Booqo Dukaanka"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
