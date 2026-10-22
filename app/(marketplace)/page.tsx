"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowRight, Send } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";

const CATEGORIES = [
  { id: 1, name: "Cake & Milk", items: "3 items", image: "/categories/cat-1.png", bg: "#F2FCE4" },
  { id: 2, name: "Organic Kiwi", items: "15 items", image: "/categories/cat-2.png", bg: "#FFFCEB" },
  { id: 3, name: "Peach", items: "3 items", image: "/categories/cat-3.png", bg: "#ECFFEC" },
  { id: 4, name: "Red Apple", items: "3 items", image: "/categories/cat-4.png", bg: "#FEEFEA" },
  { id: 5, name: "Snack", items: "10 items", image: "/categories/cat-5.png", bg: "#FFF3EB" },
  { id: 6, name: "Vegetables", items: "7 items", image: "/categories/cat-6.png", bg: "#FFF3FF" },
  { id: 7, name: "Strawberry", items: "5 items", image: "/categories/cat-7.png", bg: "#F2FCE4" },
  { id: 8, name: "Black plum", items: "10 items", image: "/categories/cat-8.png", bg: "#FEEFEA" },
  { id: 9, name: "Custard Apple", items: "3 items", image: "/categories/cat-9.png", bg: "#FFFCEB" },
  { id: 10, name: "Coffee & Tea", items: "7 items", image: "/categories/cat-10.png", bg: "#FEEFEA" },
];

export default function MarketplaceHomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#253D4E]">
      {/* 1. STORE HEADER */}
      <AuthHeader />

      <main className="flex-1 max-w-[1600px] mx-auto px-4 sm:px-8 py-8 w-full space-y-12">
        {/* 2. HERO SLIDER BANNER (Exact replica of home-page-1.png) */}
        <section className="relative overflow-hidden rounded-[30px] border border-[#BCE3C9]/40 bg-[#DEF9EC] min-h-[420px] sm:min-h-[460px] flex items-center justify-between p-6 sm:p-12 lg:p-16">
          {/* Subtle background sketched pattern */}
          <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#3BB77E_1px,transparent_1px)] [background-size:20px_20px]" />

          {/* Slider Prev/Next Controls */}
          <button
            onClick={() => setActiveSlide((prev) => (prev === 0 ? 1 : 0))}
            className="absolute left-4 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#253D4E] hover:text-[#3BB77E] transition shadow-md flex items-center justify-center"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setActiveSlide((prev) => (prev === 0 ? 1 : 0))}
            className="absolute right-4 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#253D4E] hover:text-[#3BB77E] transition shadow-md flex items-center justify-center"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Left Text & Subscribe Box */}
          <div className="relative z-10 max-w-xl pl-6 sm:pl-10">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-[#253D4E] leading-[1.15] tracking-tight mb-4">
              Fresh Vegetables <br />
              Big discount
            </h1>
            <p className="text-[#7E7E7E] text-lg sm:text-xl font-medium mb-8">
              Tell your story
            </p>

            {/* Newsletter Subscribe Input with Paper Airplane */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex items-center bg-white rounded-full p-2 max-w-[460px] shadow-sm border border-[#ECECEC]"
            >
              <div className="pl-4 text-[#7E7E7E]">
                <Send className="w-4 h-4 text-[#3BB77E]" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full px-4 text-sm text-[#253D4E] outline-none bg-transparent placeholder-[#838383]"
              />
              <button
                type="submit"
                className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-full font-bold text-sm shrink-0 shadow-sm"
              >
                Subscribe
              </button>
            </form>

            {/* Pagination Dots */}
            <div className="flex items-center gap-2 mt-10">
              <span
                onClick={() => setActiveSlide(0)}
                className={`w-3 h-3 rounded-full cursor-pointer transition ${
                  activeSlide === 0
                    ? "bg-[#3BB77E] ring-2 ring-[#3BB77E]/30"
                    : "border-2 border-[#253D4E] bg-transparent"
                }`}
              />
              <span
                onClick={() => setActiveSlide(1)}
                className={`w-3 h-3 rounded-full cursor-pointer transition ${
                  activeSlide === 1
                    ? "bg-[#3BB77E] ring-2 ring-[#3BB77E]/30"
                    : "border-2 border-[#253D4E] bg-transparent"
                }`}
              />
            </div>
          </div>

          {/* Right Fresh Grocery Bag Illustration (from home-page-1.png) */}
          <div className="hidden lg:block relative z-10 w-[580px] h-[400px] shrink-0">
            <img
              src="/home-hero-slider.png"
              alt="Fresh vegetables in canvas bag"
              className="w-full h-full object-cover object-right pointer-events-none drop-shadow-sm"
            />
          </div>
        </section>

        {/* 3. FEATURED CATEGORIES SECTION (Exact replica of home-page-1.png) */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-[#253D4E] tracking-tight">
              Featured Categories
            </h2>
            <div className="flex items-center gap-2">
              <button
                aria-label="Previous categories"
                className="w-10 h-10 rounded-full bg-[#F2F3F4] hover:bg-[#3BB77E] hover:text-white text-[#7E7E7E] transition flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                aria-label="Next categories"
                className="w-10 h-10 rounded-full bg-[#F2F3F4] hover:bg-[#3BB77E] hover:text-white text-[#7E7E7E] transition flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 10 Category Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group p-4 rounded-[16px] border border-[#ECECEC] text-center flex flex-col items-center justify-between hover:shadow-lg hover:border-[#BCE3C9] transition-all transform hover:-translate-y-1"
                style={{ backgroundColor: cat.bg }}
              >
                <div className="w-20 h-20 mb-3 flex items-center justify-center overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition duration-300"
                  />
                </div>
                <h3 className="font-bold text-[14px] text-[#253D4E] group-hover:text-[#3BB77E] transition leading-snug line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[12px] text-[#7E7E7E] font-medium mt-1">
                  {cat.items}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* 4. NEWSLETTER BANNER, 5 VALUE FEATURES & MULTI-COLUMN FOOTER */}
      <AuthFooter />
    </div>
  );
}
