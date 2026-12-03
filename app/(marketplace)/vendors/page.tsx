"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  Store,
  ShieldCheck,
  Star,
  MapPin,
  Package,
  ArrowRight,
  Search,
  CheckCircle2,
} from "lucide-react";

interface VendorProfile {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  imageUrl?: string;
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
    imageUrl: "/shops/shop-bakaara.jpg",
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
    imageUrl: "/shops/shop-dalsan.jpg",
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
    imageUrl: "/shops/shop-hodan.jpg",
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
    imageUrl: "/shops/shop-wadajir.jpg",
    branchesCount: 1,
    productsCount: 24,
    rating: 4.7,
    reviewsCount: 52,
    isVerified: true,
    isOfficialStore: false,
    isAnzalotiExpress: false,
  },
  {
    id: "v5",
    name: "Liido Marine Superstore & Fresh Market",
    slug: "liido-marine-market",
    category: "Fresh Seafood, Imported Groceries & Deli",
    location: "Liido Beach Boulevard, Abdiaziz, Mogadishu",
    imageUrl: "/shops/shop-liido.jpg",
    branchesCount: 2,
    productsCount: 38,
    rating: 4.9,
    reviewsCount: 88,
    isVerified: true,
    isOfficialStore: true,
    isAnzalotiExpress: true,
  },
  {
    id: "v6",
    name: "Hargeisa Central Plaza & Spice Souq",
    slug: "hargeisa-central-plaza",
    category: "Traditional Spices, Frankincense & Dry Foods",
    location: "Total Roundabout, 26 June District, Hargeisa",
    imageUrl: "/shops/shop-hargeisa.jpg",
    branchesCount: 3,
    productsCount: 45,
    rating: 5.0,
    reviewsCount: 112,
    isVerified: true,
    isOfficialStore: true,
    isAnzalotiExpress: true,
  },
  {
    id: "v7",
    name: "Vienna Grand Superstore & Artisan Bakery",
    slug: "vienna-grand-superstore",
    category: "European Pastries, Artisan Breads & Confectionery",
    location: "Vienna Commercial Plaza, KM4 Central, Mogadishu",
    imageUrl: "/shops/shop-vienna.jpg",
    branchesCount: 2,
    productsCount: 54,
    rating: 4.9,
    reviewsCount: 134,
    isVerified: true,
    isOfficialStore: true,
    isAnzalotiExpress: true,
  },
  {
    id: "v8",
    name: "Catalonia Plaza & Mediterranean Market",
    slug: "catalonia-plaza-market",
    category: "Gourmet Deli, Olive Oils & Mediterranean Goods",
    location: "Catalonia Boulevard, Jigjiga Yar, Hargeisa",
    imageUrl: "/shops/shop-catalonia.jpg",
    branchesCount: 3,
    productsCount: 62,
    rating: 5.0,
    reviewsCount: 148,
    isVerified: true,
    isOfficialStore: true,
    isAnzalotiExpress: true,
  },
];

export default function VendorsDirectoryPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [search, setSearch] = useState("");
  const [vendors, setVendors] = useState<VendorProfile[]>(VENDORS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0D0E11] text-[#171717] dark:text-[#EAEAEA] font-sans transition-colors duration-200">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Page Banner */}
        <div className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#2B303B] p-8 sm:p-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#EFF4FF] dark:bg-[#17285E]/60 text-[#03045E] dark:text-[#5B8DEF] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === "en" ? "100% KYC Verified Merchants" : "Ganacsato La Xaqiijiyay"}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#171717] dark:text-white tracking-tight">
              {lang === "en" ? "Verified Vendor Directory" : "Dukaamada La Xaqiijiyay"}
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#9DA4B0] leading-relaxed">
              {lang === "en"
                ? "Browse certified local grocery stores, supermarkets, and camel dairy farms. Every seller complies with Anzaloti KYC verification and multi-branch order fulfillment standards."
                : "Sahmi dukaamada raashinka iyo beeraha caanaha ee shahaadiga ah ee u hoggaansan heerarka tayada Anzaloti."}
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-3 w-full md:w-auto">
            <Link
              href="/register/vendor"
              className="px-6 py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition"
            >
              <span>{lang === "en" ? "Apply as a Merchant" : "Ka mid noqo Ganacsatada"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-3 bg-white dark:bg-[#16181D] px-5 py-3.5 rounded-2xl border border-[#CCCBD0] dark:border-[#2B303B] max-w-md shadow-xs focus-within:border-[#03045E] dark:focus-within:border-[#5B8DEF] transition">
          <Search className="w-5 h-5 text-[#6B7280] dark:text-[#9DA4B0] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "en"
                ? "Search stores by name, city zone, category..."
                : "Raadi dukaamada magaca, xaafadda..."
            }
            className="w-full bg-transparent text-sm text-[#171717] dark:text-white outline-none placeholder-[#9DA4B0]"
          />
        </div>

        {/* Vendors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((vendor) => (
            <div
              key={vendor.id}
              className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#2B303B] p-6 sm:p-8 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-6 group"
            >
              <div className="space-y-4">
                {/* Header row with photo, name, badges */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border border-[#CCCBD0]/50 dark:border-[#2B303B] bg-gray-100 dark:bg-[#20242C] shadow-xs group-hover:scale-105 transition duration-300">
                      <Image
                        src={vendor.imageUrl || vendor.logoUrl || "/shops/shop-bakaara.jpg"}
                        alt={vendor.name}
                        fill
                        sizes="80px"
                        className="object-cover group-hover:scale-110 transition duration-500"
                      />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#5B8DEF] transition flex items-center gap-2">
                        <span>{vendor.name}</span>
                        {vendor.isVerified && (
                          <ShieldCheck className="w-4 h-4 text-[#34BF87] shrink-0" />
                        )}
                      </h2>
                      <span className="text-xs text-[#6B7280] dark:text-[#9DA4B0]">{vendor.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{vendor.rating.toFixed(1)}</span>
                    <span className="text-[#6B7280] dark:text-[#9DA4B0] text-[10px]">({vendor.reviewsCount})</span>
                  </div>
                </div>

                {/* Badges strip */}
                <div className="flex flex-wrap gap-2">
                  {vendor.isOfficialStore && (
                    <span className="bg-[#EFF4FF] dark:bg-[#17285E]/50 text-[#03045E] dark:text-[#8BB4FF] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {lang === "en" ? "Official Store" : "Dukaan Rasmi ah"}
                    </span>
                  )}
                  {vendor.isAnzalotiExpress && (
                    <span className="bg-emerald-50 dark:bg-emerald-950/40 text-[#34BF87] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {lang === "en" ? "Anzaloti Express" : "Anzaloti Degdeg ah"}
                    </span>
                  )}
                  <span className="bg-gray-100 dark:bg-[#20242C] text-[#6B7280] dark:text-[#9DA4B0] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {vendor.branchesCount} {lang === "en" ? "Branches" : "Laamood"}
                  </span>
                  <span className="bg-gray-100 dark:bg-[#20242C] text-[#6B7280] dark:text-[#9DA4B0] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {vendor.productsCount} {lang === "en" ? "Products" : "Badeeco"}
                  </span>
                </div>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#9DA4B0]">
                  <MapPin className="w-3.5 h-3.5 text-[#03045E] dark:text-[#5B8DEF] shrink-0" />
                  <span className="truncate">{vendor.location}</span>
                </div>
              </div>

              {/* Action */}
              <div className="pt-4 border-t border-[#CCCBD0]/40 dark:border-[#2B303B]/60 flex items-center justify-between">
                <span className="text-xs text-[#6B7280] dark:text-[#9DA4B0] font-medium">
                  {lang === "en" ? "Doorstep & In-Store Pickup" : "Gaarsiin & Ka Qaadasho"}
                </span>
                <Link
                  href={`/shop/${vendor.slug}`}
                  className="px-5 py-2.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-xs flex items-center gap-2 transition shadow-sm"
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
