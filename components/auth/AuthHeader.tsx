"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ChevronDown,
  Repeat,
  Heart,
  ShoppingCart,
  User,
  LayoutGrid,
  Flame,
  Headphones,
  Menu,
  X,
} from "lucide-react";

export default function AuthHeader() {
  const [category, setCategory] = useState("All Categories");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="w-full bg-white font-sans border-b border-[#ECECEC] text-[#253D4E]">
      {/* 1. TOP MICRO-BAR */}
      <div className="border-b border-[#ECECEC] text-[13px] text-[#7E7E7E] py-2 px-4 sm:px-8">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          {/* Top Left Links */}
          <div className="hidden lg:flex items-center gap-4 divide-x divide-[#ECECEC]">
            <Link href="/about" className="hover:text-[#3BB77E] transition">About Us</Link>
            <Link href="/login" className="pl-4 hover:text-[#3BB77E] transition">My Account</Link>
            <Link href="/wishlist" className="pl-4 hover:text-[#3BB77E] transition">Wishlist</Link>
            <Link href="/order-tracking" className="pl-4 hover:text-[#3BB77E] transition">Order Tracking</Link>
          </div>

          {/* Top Center Announcement */}
          <div className="text-center flex-1 lg:flex-initial text-xs sm:text-[13px] text-[#7E7E7E]">
            <span>100% Secure delivery without contacting the courier</span>
          </div>

          {/* Top Right Help & Localization */}
          <div className="hidden sm:flex items-center gap-4 divide-x divide-[#ECECEC] text-xs sm:text-[13px]">
            <div className="flex items-center gap-1">
              <span>Need help? Call Us:</span>
              <span className="text-[#3BB77E] font-semibold">+ 1800 900</span>
            </div>
            <div className="pl-4 flex items-center gap-1 cursor-pointer hover:text-[#3BB77E] transition">
              <span>English</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </div>
            <div className="pl-4 flex items-center gap-1 cursor-pointer hover:text-[#3BB77E] transition">
              <span>USD ($)</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-5 flex items-center justify-between gap-6">
        {/* Brand Logo (Nest style with Anzaloti branding) */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#34BF87] via-[#3BB77E] to-[#2ecc71] flex items-center justify-center text-white shadow-sm">
            <span className="font-black text-2xl tracking-tighter">A</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="text-3xl font-extrabold text-[#253D4E] tracking-tight">Anzaloti</span>
              <span className="w-2 h-2 rounded-full bg-[#3BB77E] mt-2"></span>
            </div>
            <span className="text-[10px] tracking-[0.2em] font-bold text-[#7E7E7E] uppercase -mt-1">
              MART & GROCERY
            </span>
          </div>
        </Link>

        {/* Center Search Bar */}
        <div className="hidden md:flex flex-1 max-w-[650px] mx-4">
          <div className="w-full flex items-center border-2 border-[#BCE3C9] rounded-[6px] h-[50px] bg-white px-2">
            {/* Category Dropdown */}
            <div className="relative shrink-0 flex items-center gap-2 px-3 text-[14px] font-bold text-[#253D4E] cursor-pointer border-r border-[#ECECEC]">
              <span>{category}</span>
              <ChevronDown className="w-4 h-4 text-[#7E7E7E]" />
            </div>
            {/* Search Input */}
            <input
              type="text"
              placeholder="I'm looking for..."
              className="flex-1 px-4 text-[14px] text-[#253D4E] placeholder-[#838383] bg-transparent outline-none"
            />
            {/* Search Icon */}
            <button
              aria-label="Search"
              className="px-3 text-[#253D4E] hover:text-[#3BB77E] transition"
            >
              <Search className="w-5 h-5 text-[#7E7E7E]" />
            </button>
          </div>
        </div>

        {/* Right Action Icons (Compare, Wishlist, Cart, Log in) */}
        <div className="flex items-center gap-6 sm:gap-8 shrink-0 text-[#253D4E]">
          {/* Compare */}
          <Link
            href="/compare"
            className="hidden xl:flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <div className="relative">
              <Repeat className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
            </div>
            <span className="text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">Compare</span>
          </Link>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            className="hidden sm:flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <div className="relative">
              <Heart className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
              <span className="absolute -top-2 -right-2.5 bg-[#3BB77E] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                17
              </span>
            </div>
            <span className="text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">Wishlist</span>
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            className="flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <div className="relative">
              <ShoppingCart className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
              <span className="absolute -top-2 -right-2.5 bg-[#3BB77E] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                17
              </span>
            </div>
            <span className="hidden sm:inline text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">Cart</span>
          </Link>

          {/* Log in */}
          <Link
            href="/login"
            className="flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <User className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
            <span className="text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">Log in</span>
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-[#253D4E] p-1"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* 3. NAVIGATION BAR */}
      <div className="border-t border-[#ECECEC] hidden lg:block">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Browse All Categories Button */}
            <button className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-5 py-3 rounded-[6px] font-bold text-[15px] flex items-center gap-2.5 shadow-sm">
              <LayoutGrid className="w-4 h-4" />
              <span>Browse All Categories</span>
              <ChevronDown className="w-4 h-4 ml-1" />
            </button>

            {/* Nav Links */}
            <nav className="flex items-center gap-7 text-[15px] font-bold text-[#253D4E]">
              <Link href="/deals" className="flex items-center gap-1.5 text-[#253D4E] hover:text-[#3BB77E] transition">
                <Flame className="w-4 h-4 text-[#3BB77E]" />
                <span>Deals</span>
              </Link>
              <Link href="/" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>Home</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7E7E7E]" />
              </Link>
              <Link href="/about" className="hover:text-[#3BB77E] transition">
                About
              </Link>
              <Link href="/shop" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>Shop</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7E7E7E]" />
              </Link>
              <Link href="/vendors" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>Vendors</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7E7E7E]" />
              </Link>
              <Link href="/mega-menu" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>Mega menu</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7E7E7E]" />
              </Link>
              <Link href="/blog" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>Blog</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7E7E7E]" />
              </Link>
              <Link href="/pages" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>Pages</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7E7E7E]" />
              </Link>
              <Link href="/contact" className="hover:text-[#3BB77E] transition">
                Contact
              </Link>
            </nav>
          </div>

          {/* Right Support Hotline */}
          <div className="flex items-center gap-3 py-3">
            <Headphones className="w-8 h-8 text-[#253D4E]" />
            <div className="flex flex-col">
              <span className="text-[#3BB77E] font-black text-xl leading-none">1900 - 888</span>
              <span className="text-[11px] text-[#7E7E7E] tracking-wider uppercase font-medium">
                24/7 Support Center
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
