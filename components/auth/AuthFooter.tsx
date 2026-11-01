"use client";

import Link from "next/link";
import {
  Send,
  MapPin,
  Headphones,
  Mail,
  Clock,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  ShieldCheck,
  Truck,
  RefreshCw,
  Award,
  Sparkles,
} from "lucide-react";

export default function AuthFooter() {
  return (
    <footer className="w-full bg-white dark:bg-[#171717] font-sans text-[#171717] dark:text-white pt-12 border-t border-[#CCCBD0]/60 dark:border-[#3D3D3D] transition-colors">
      {/* 1. NEWSLETTER & BRAND BANNER */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-12">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#EFF4FF] via-[#F4F5F7] to-[#E1EAFF] dark:from-[#1E1E1E] dark:via-[#1A1A1A] dark:to-[#242424] border border-[#2F4EFF]/20 dark:border-[#3D3D3D] min-h-[320px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-14 gap-8 shadow-xs">
          {/* Subtle background decoration */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#2F4EFF_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Left Text & Form */}
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#2F4EFF] text-white inline-flex items-center gap-1.5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Anzaloti Marketplace & Delivery</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#171717] dark:text-white leading-tight tracking-tight">
              Duni aad wax walba ka heli karto, <br className="hidden sm:inline" />
              <span className="text-[#2F4EFF]">oo gacantaada ku jirta.</span>
            </h2>
            <p className="text-[#6B7280] dark:text-[#9A9FA5] text-sm sm:text-base font-medium">
              A world of everything, right in your hands. Connect with verified Somali retailers, enjoy doorstep delivery with Anzaloti-Delivery, and pay effortlessly via EVC Plus & ZAAD.
            </p>

            {/* Subscribe Form */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex items-center bg-white dark:bg-[#1E1E1E] rounded-full p-2 max-w-[480px] shadow-sm border border-[#CCCBD0] dark:border-[#3D3D3D]"
            >
              <div className="pl-4 text-[#6B7280] dark:text-[#9A9FA5]">
                <Send className="w-4 h-4 text-[#2F4EFF]" />
              </div>
              <input
                type="email"
                placeholder="Enter your email for exclusive deals..."
                className="w-full px-4 text-xs sm:text-sm text-[#171717] dark:text-white outline-none bg-transparent placeholder-[#6B7280] dark:placeholder-[#9A9FA5]"
              />
              <button
                type="submit"
                className="bg-[#2F4EFF] hover:bg-[#253ecb] transition text-white px-6 py-2.5 sm:px-8 sm:py-3 rounded-full font-bold text-xs sm:text-sm shrink-0 shadow-md shadow-[#2F4EFF]/20"
              >
                Subscribe
              </button>
            </form>
          </div>

          {/* Right Feature Graphic (Clean Vector presentation) */}
          <div className="hidden lg:flex relative z-10 flex-col gap-3 w-80 bg-white/90 dark:bg-[#242424]/90 backdrop-blur-xs p-6 rounded-3xl border border-[#CCCBD0]/60 dark:border-[#3D3D3D] shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECFFEC] dark:bg-[#152A20] text-[#34BF87] flex items-center justify-center font-bold">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-black text-[#171717] dark:text-white block">Anzaloti-Delivery</span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">Real-time live fleet tracking</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-black text-[#171717] dark:text-white block">100% Escrow Protection</span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">48-Hour buyer dispute window</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF8EB] dark:bg-[#2A2219] text-[#FE974A] flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-black text-[#171717] dark:text-white block">Verified Merchants</span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">National ID & KYC audited</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. VALUE PROPOSITION FEATURE STRIP (5 CARDS) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                Best Prices & Deals
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                Direct from Somali merchants
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#ECFFEC] dark:bg-[#152A20] text-[#34BF87] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                Anzaloti-Delivery
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                Cars, motorcycles & trucks
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                Secure Mobile Money
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                EVC Plus, ZAAD, SAHAL
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#FFF8EB] dark:bg-[#2A2219] text-[#FE974A] flex items-center justify-center shrink-0">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                Hassle-Free Returns
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                Fair mediation & refunds
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                24/7 Local Support
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                Bilingual English & Somali
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MULTI-COLUMN SITEMAP */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 pb-12 border-b border-[#CCCBD0]/60 dark:border-[#3D3D3D]">
          {/* Col 1: Brand Info & Contact */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#2F4EFF] flex items-center justify-center font-black text-white text-xl shadow-sm">
                A
              </div>
              <div>
                <span className="font-black text-xl text-[#171717] dark:text-white block leading-tight">Anzaloti</span>
                <span className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider font-bold">Marketplace</span>
              </div>
            </Link>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed max-w-sm">
              Somalia&apos;s premier next-generation multi-vendor e-commerce platform. Connect with trusted merchants across Mogadishu, Hargeisa, and Kismayo.
            </p>
            <div className="space-y-2 text-xs text-[#171717] dark:text-white">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2F4EFF] shrink-0" />
                <span>KM4 Commerce Center, Mogadishu, Somalia</span>
              </div>
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-[#2F4EFF] shrink-0" />
                <span className="font-bold">Hotline: 1900 - 888 / +252 61 500 0000</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#2F4EFF] shrink-0" />
                <span>support@anzaloti.com</span>
              </div>
            </div>
          </div>

          {/* Col 2: Marketplace Surfaces */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] font-semibold">
              <li><Link href="/search" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Browse Catalog</Link></li>
              <li><Link href="/categories" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">All Categories</Link></li>
              <li><Link href="/shops" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Merchant Shops</Link></li>
              <li><Link href="/deals" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Daily Deals</Link></li>
              <li><Link href="/order-tracking" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Order Tracking</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">My Account</Link></li>
            </ul>
          </div>

          {/* Col 3: Business & Portals */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              Portals
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] font-semibold">
              <li><Link href="/vendor" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Vendor Hub</Link></li>
              <li><Link href="/register/vendor" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Apply as Vendor</Link></li>
              <li><Link href="/delivery" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Courier Portal</Link></li>
              <li><Link href="/courier-application" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Join Fleet Network</Link></li>
              <li><Link href="/admin" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Admin Operations</Link></li>
              <li><Link href="/login" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Portal Sign In</Link></li>
            </ul>
          </div>

          {/* Col 4: Corporate & Policy */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              Corporate
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] font-semibold">
              <li><Link href="/about" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">About Anzaloti</Link></li>
              <li><Link href="/contact" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Contact & Help</Link></li>
              <li><Link href="/compare" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Compare Items</Link></li>
              <li><Link href="/wishlist" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Saved Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">Checkout Cart</Link></li>
            </ul>
          </div>

          {/* Col 5: Payment Methods */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              Accepted Payments
            </h4>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mb-3">Instant mobile money escrow settlement</p>
            <div className="flex flex-wrap gap-2 items-center">
              <span className="px-3 py-1.5 rounded-lg bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF] border border-[#E1EAFF] dark:border-[#2F4EFF]/30">
                EVC Plus
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF] border border-[#E1EAFF] dark:border-[#2F4EFF]/30">
                ZAAD
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-xs font-bold text-[#2F4EFF] dark:text-[#7B96FF] border border-[#E1EAFF] dark:border-[#2F4EFF]/30">
                SAHAL
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#F4F5F7] dark:bg-[#242424] text-xs font-bold text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D]">
                Cash On Delivery
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM COPYRIGHT & SOCIAL BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7280] dark:text-[#9A9FA5] gap-4">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <strong className="text-[#171717] dark:text-white">Anzaloti</strong> — Multi-Vendor E-Commerce Marketplace. All rights reserved.
        </p>

        {/* Social Icons */}
        <div className="flex items-center gap-3">
          <span className="text-[#171717] dark:text-white font-bold mr-2">Follow Us:</span>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
            className="w-8 h-8 rounded-full bg-[#2F4EFF] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Facebook className="w-4 h-4" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Twitter"
            className="w-8 h-8 rounded-full bg-[#2F4EFF] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="w-8 h-8 rounded-full bg-[#2F4EFF] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            className="w-8 h-8 rounded-full bg-[#2F4EFF] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Youtube className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
