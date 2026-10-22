"use client";

import Link from "next/link";
import { Search, Home } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#253D4E]">
      {/* 1. STORE HEADER */}
      <AuthHeader />

      {/* 2. 404 MAIN BODY (Exact replica of 404.jpg) */}
      <main className="flex-1 max-w-[800px] mx-auto px-4 py-16 sm:py-24 w-full flex flex-col items-center justify-center text-center">
        {/* 404 Bitten Cookie Illustration */}
        <div className="w-[300px] max-w-full mx-auto mb-4">
          <img
            src="/404-illustration.png"
            alt="404 Page Not Found"
            className="w-full h-auto object-contain pointer-events-none"
          />
        </div>

        {/* Title & Description */}
        <h1 className="text-4xl sm:text-[46px] font-black text-[#253D4E] tracking-tight leading-tight mb-3">
          Page Not Found
        </h1>
        <p className="text-[15px] text-[#7E7E7E] max-w-md mx-auto leading-relaxed mb-8">
          The link you clicked may be broken or the page may have been removed.{" "}
          visit the{" "}
          <Link href="/" className="text-[#3BB77E] font-semibold hover:underline">
            Homepage
          </Link>{" "}
          or{" "}
          <Link href="/contact" className="text-[#3BB77E] font-semibold hover:underline">
            Contact us
          </Link>{" "}
          about the problem
        </p>

        {/* Search Keyword Input */}
        <div className="w-full max-w-[440px] relative mb-8">
          <input
            type="text"
            placeholder="Enter keyword..."
            className="w-full h-[52px] border border-[#ECECEC] rounded-[8px] pl-5 pr-12 text-[14px] text-[#253D4E] placeholder-[#838383] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
          />
          <button
            type="button"
            aria-label="Search"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7E7E7E] hover:text-[#3BB77E] transition"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>

        {/* Back To Home Page Button matching 404.jpg */}
        <Link
          href="/"
          className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-[8px] font-bold text-[14px] shadow-sm inline-flex items-center gap-2.5"
        >
          <Home className="w-4 h-4" />
          <span>Back To Home Page</span>
        </Link>
      </main>

      {/* 3. NEWSLETTER BANNER, 5 VALUE FEATURES & MULTI-COLUMN FOOTER */}
      <AuthFooter />
    </div>
  );
}
