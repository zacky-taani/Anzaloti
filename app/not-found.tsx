"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Home, ArrowRight, Store, Package, HelpCircle } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";

export default function NotFound() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (keyword.trim()) {
      router.push(`/search?q=${encodeURIComponent(keyword.trim())}`);
    } else {
      router.push("/search");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#171717] font-sans text-[#171717] dark:text-white transition-colors duration-200">
      {/* 1. STORE HEADER */}
      <AuthHeader />

      {/* 2. 404 MAIN BODY */}
      <main className="flex-1 max-w-3xl mx-auto px-4 py-16 sm:py-20 w-full flex flex-col items-center justify-center text-center space-y-6">
        {/* Modern 404 Badge Illustration */}
        <div className="relative">
          <div className="text-8xl sm:text-9xl font-black text-[#03045E]/10 tracking-widest select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-3xl bg-[#EFF4FF] dark:bg-[#03045E]/20 border border-[#03045E]/20 text-[#03045E] dark:text-[#7B96FF] flex items-center justify-center shadow-lg">
              <HelpCircle aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-[#171717] dark:text-white tracking-tight">
            Bogga Lama Helin / Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#9A9FA5] max-w-md mx-auto leading-relaxed">
            The link you followed may be incorrect, expired, or the page has been moved. Search the marketplace or return home.
          </p>
        </div>

        {/* Search Keyword Form */}
        <form onSubmit={handleSearch} className="w-full max-w-md relative">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search products, groceries, shops..."
            className="w-full h-12 border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl pl-5 pr-12 text-sm text-[#171717] dark:text-white placeholder-[#6B7280] dark:placeholder-[#9A9FA5] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] transition shadow-xs"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#03045E] transition"
          >
            <Search aria-hidden="true" className="w-[20px] h-[20px]" />
          </button>
        </form>

        {/* Quick Navigation Shortcuts */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="bg-[#03045E] hover:bg-[#020344] transition text-white px-6 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-[#03045E]/20 inline-flex items-center gap-2"
          >
            <Home aria-hidden="true" className="w-[16px] h-[16px]" />
            <span>Return to Homepage</span>
          </Link>
          <Link
            href="/dashboard"
            className="bg-[#EFF4FF] dark:bg-[#03045E]/20 hover:bg-[#E1EAFF] dark:hover:bg-[#03045E]/30 transition text-[#03045E] dark:text-[#7B96FF] px-6 py-3 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <Package aria-hidden="true" className="w-[16px] h-[16px]" />
            <span>Go to Dashboard</span>
          </Link>
          <Link
            href="/contact"
            className="border border-[#CCCBD0] dark:border-[#3D3D3D] hover:bg-gray-50 dark:hover:bg-[#242424] transition text-[#171717] dark:text-white px-6 py-3 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <span>Contact Support</span>
          </Link>
        </div>
      </main>

      {/* 3. FOOTER */}
      <AuthFooter />
    </div>
  );
}
