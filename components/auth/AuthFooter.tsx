"use client";

import Link from "next/link";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  Award,
  Clock,
  Facebook,
  Headset,
  Instagram,
  Mail,
  MapPin,
  RefreshCw,
  Send,
  ShieldCheck,
  Truck,
  Twitter,
  Youtube,
} from "lucide-react";

export default function AuthFooter() {
  const lang = useLanguageStore((state) => state.lang);

  return (
    <footer className="w-full bg-white dark:bg-black font-sans text-[#171717] dark:text-white pt-14 border-t border-[#CCCBD0] dark:border-[#3D3D3D] transition-colors">
      {/* 1. NEWSLETTER & BRAND BANNER (Pure white in light mode, crisp black in dark mode, zero gradients) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-14">
        <div className="rounded-[28px] bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] min-h-[380px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-16 gap-10 shadow-sm">
          {/* Left Text & Form */}
          <div className="max-w-3xl space-y-6">
            <h2 className="flex flex-col gap-3 text-3xl sm:text-[34px] lg:text-[36px] font-black text-[#171717] dark:text-white leading-[1.35] tracking-[0.01em]">
              {lang === "en" ? (
                <>
                  <span className="block">A world where you find everything you need,</span>
                  <span className="block text-[#03045E] dark:text-[#E1EAFF]">right in your hands.</span>
                </>
              ) : (
                <>
                  <span className="block">Duni aad wax walba ka heli karto,</span>
                  <span className="block text-[#03045E] dark:text-[#E1EAFF]">oo gacantaada ku jirta.</span>
                </>
              )}
            </h2>
            <p className="text-[#6B7280] dark:text-[#9A9FA5] text-base sm:text-[17px] font-normal leading-[1.8] tracking-[0.015em] max-w-xl">
              {lang === "en"
                ? "Connect with verified Somali retailers, enjoy doorstep delivery with Anzaloti-Delivery, and pay effortlessly via EVC Plus & ZAAD."
                : "Ku xirnow ganacsatada la aaminsan yahay ee Soomaaliyeed, ku raaxayso gaarsiinta gurigaaga ee Anzaloti-Delivery, oo ku bixi si fudud EVC Plus & ZAAD."}
            </p>

            {/* Subscribe Form */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white dark:bg-[#242424] rounded-3xl sm:rounded-full p-2.5 max-w-[540px] shadow-sm border border-[#CCCBD0] dark:border-[#3D3D3D]"
            >
              <div className="flex items-center min-w-0 flex-1">
                <div className="pl-4 text-[#6B7280] dark:text-[#9A9FA5]">
                  <Send aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)]" />
                </div>
                <input
                  type="email"
                  placeholder={
                    lang === "en"
                      ? "Enter your email for exclusive deals..."
                      : "Geli emailkaaga si aad u hesho qiimo dhimis..."
                  }
                  className="w-full min-w-0 px-4 text-sm sm:text-base text-[#171717] dark:text-white outline-none bg-transparent placeholder-[#6B7280] dark:placeholder-[#9A9FA5]"
                />
              </div>
              <button
                type="submit"
                className="bg-[#03045E] hover:bg-[#020344] transition text-white px-7 py-3.5 sm:px-9 sm:py-3.5 rounded-full font-bold text-sm sm:text-base shrink-0"
              >
                {lang === "en" ? "Subscribe" : "Is-qor"}
              </button>
            </form>
          </div>

          {/* Right Quick-Access Card (Functional Storefront Shortcuts) */}
          <div className="hidden lg:flex flex-col w-[400px] shrink-0 bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] overflow-hidden shadow-sm">
            <div className="px-6 py-4 bg-[#F4F5F7] dark:bg-[#242424] border-b border-[#CCCBD0] dark:border-[#3D3D3D] flex items-center justify-between">
              <span className="text-sm font-black text-[#171717] dark:text-white tracking-normal">
                {lang === "en" ? "Explore Marketplace" : "Sahmi Suuqa"}
              </span>
              <span className="text-xs font-bold text-[#03045E] dark:text-[#E1EAFF]">
                {lang === "en" ? "Direct Access" : "Si Toos Ah"}
              </span>
            </div>

            <div className="divide-y divide-[#CCCBD0]/70 dark:divide-[#3D3D3D]">
              <Link
                href="/deals"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] transition-colors group"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#171717] dark:text-white block leading-snug group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] transition-colors">
                    {lang === "en" ? "Daily Deals" : "Qiimo Dhimista Maalinlaha"}
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5] block leading-relaxed">
                    {lang === "en" ? "Save up to 30% on electronics, fashion & more" : "Kaydi ilaa 30% elektaroonig, dhar & wax kale"}
                  </span>
                </div>
                <ArrowRight aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>

              <Link
                href="/shops"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] transition-colors group"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#171717] dark:text-white block leading-snug group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] transition-colors">
                    {lang === "en" ? "Mogadishu & Hargeisa Shops" : "Dukaamada Muqdisho & Hargeysa"}
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5] block leading-relaxed">
                    {lang === "en" ? "Browse official multi-branch stores" : "Daawo dukaamada rasmiga ah ee laamaha leh"}
                  </span>
                </div>
                <ArrowRight aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>

              <Link
                href="/order-tracking"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] transition-colors group"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#171717] dark:text-white block leading-snug group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] transition-colors">
                    {lang === "en" ? "Track Your Parcel" : "Raac Dalabkaaga"}
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5] block leading-relaxed">
                    {lang === "en" ? "Live route status & 4-digit handover OTP" : "Xaaladda gaadiidka & lambarka OTP-ga"}
                  </span>
                </div>
                <ArrowRight aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. VALUE PROPOSITION FEATURE STRIP (5 CARDS) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/25 text-[#03045E] dark:text-[#E1EAFF] flex items-center justify-center shrink-0">
              <Award aria-hidden="true" className="w-[24px] h-[24px]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "Best Prices & Deals" : "Qiimaha & Fursadaha Ugu Fiican"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.6]">
                {lang === "en" ? "Direct from Somali merchants" : "Toos uga timid ganacsatada"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#152A20] text-[#34BF87] flex items-center justify-center shrink-0">
              <Truck aria-hidden="true" className="w-[24px] h-[24px]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                Anzaloti-Delivery
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.6]">
                {lang === "en" ? "Cars, motorcycles & trucks" : "Baabuur, mootooyin & gaadiid"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/25 text-[#03045E] dark:text-[#E1EAFF] flex items-center justify-center shrink-0">
              <ShieldCheck aria-hidden="true" className="w-[24px] h-[24px]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "Secure Mobile Money" : "Lacag Bixin Mobile oo Aamin ah"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.6]">
                EVC Plus, ZAAD, SAHAL
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#2A2219] text-[#FE974A] flex items-center justify-center shrink-0">
              <RefreshCw aria-hidden="true" className="w-[24px] h-[24px]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "Hassle-Free Returns" : "Soo Celin Fudud oo Aan Dhib Lahayn"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.6]">
                {lang === "en" ? "Fair mediation & refunds" : "Dhex-dhexaadin & lacag-celin"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/25 text-[#03045E] dark:text-[#E1EAFF] flex items-center justify-center shrink-0">
              <Headset aria-hidden="true" className="w-[24px] h-[24px]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "24/7 Local Support" : "Taageero Maxalli ah 24/7"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.6]">
                {lang === "en" ? "Bilingual English & Somali" : "Laba-luqadood: Soomaali & Ingiriis"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MULTI-COLUMN SITEMAP */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 pb-16 border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
          {/* Col 1: Brand Info & Contact */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-1.5">
              <AnzalotiLogo href="/" size="lg" />
              <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-widest font-bold block">
                {lang === "en" ? "Marketplace" : "Suuqa Ganacsiga"}
              </span>
            </div>
            <p className="text-[15px] text-[#6B7280] dark:text-[#9A9FA5] leading-[1.9] tracking-[0.02em] max-w-md">
              {lang === "en"
                ? "A multi-vendor e-commerce platform connecting trusted merchants across Mogadishu, Hargeisa, and Kismayo."
                : "Suuqa ganacsiga ee dukaamada badan oo isku xiraya ganacsatada la aaminsan yahay ee Muqdisho, Hargeysa, iyo Kismaayo."}
            </p>
            <div className="space-y-4 text-[15px] text-[#171717] dark:text-[#CCCBD0] leading-[1.7] tracking-[0.015em]">
              <div className="flex items-center gap-3">
                <MapPin aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] shrink-0" />
                <span>
                  {lang === "en"
                    ? "KM4 Commerce Center, Mogadishu, Somalia"
                    : "Xarunta Ganacsiga KM4, Muqdisho, Soomaaliya"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Headset aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] shrink-0" />
                <span className="font-bold">Hotline: 1900 - 888 / +252 61 500 0000</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] shrink-0" />
                <span>support@anzaloti.com</span>
              </div>
            </div>
          </div>

          {/* Col 2: Marketplace Surfaces */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-6 uppercase tracking-widest">
              {lang === "en" ? "Marketplace" : "Suuqa"}
            </h4>
            <ul className="space-y-4 text-[15px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.7] tracking-[0.02em]">
              <li>
                <Link href="/search" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Browse Catalog" : "Baadh Badeecadaha"}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "All Categories" : "Dhammaan Qaybaha"}
                </Link>
              </li>
              <li>
                <Link href="/shops" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Merchant Shops" : "Dukaamada Ganacsatada"}
                </Link>
              </li>
              <li>
                <Link href="/deals" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Daily Deals" : "Qiimo Dhimista Maalinlaha"}
                </Link>
              </li>
              <li>
                <Link href="/order-tracking" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Order Tracking" : "Raadinta Dalabka"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "My Account" : "Koontadayda"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Business & Portals */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-6 uppercase tracking-widest">
              {lang === "en" ? "Portals" : "Xarumaha"}
            </h4>
            <ul className="space-y-4 text-[15px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.7] tracking-[0.02em]">
              <li>
                <Link href="/vendor" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Vendor Hub" : "Xarunta Ganacsadaha"}
                </Link>
              </li>
              <li>
                <Link href="/register/vendor" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Apply as Vendor" : "Codso Inaad Noqoto Ganacsade"}
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Courier Portal" : "Xarunta Gaarsiiyaha"}
                </Link>
              </li>
              <li>
                <Link href="/courier-application" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Join Fleet Network" : "Ku Biir Gaadiidka Gaarsiinta"}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Admin Operations" : "Maamulka Guud"}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Portal Sign In" : "Gal Xarunta"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Corporate & Policy */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-6 uppercase tracking-widest">
              {lang === "en" ? "Corporate" : "Shirkadda"}
            </h4>
            <ul className="space-y-4 text-[15px] text-[#6B7280] dark:text-[#9A9FA5] font-medium leading-[1.7] tracking-[0.02em]">
              <li>
                <Link href="/about" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "About Anzaloti" : "Nagu Saabsan"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Contact & Help" : "Xiriir & Caawinaad"}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Compare Items" : "Barbardhig Alaabta"}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Saved Wishlist" : "Waxyaabaha La Doortay"}
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#03045E] dark:hover:text-[#E1EAFF] transition">
                  {lang === "en" ? "Checkout Cart" : "Gaadhiga Wax-iibsiga"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Payment Methods */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-6 uppercase tracking-widest">
              {lang === "en" ? "Accepted Payments" : "Lacag-bixinta La Ogolyahay"}
            </h4>
            <p className="text-[15px] text-[#6B7280] dark:text-[#9A9FA5] leading-[1.8] tracking-[0.015em] mb-5">
              {lang === "en"
                ? "Instant mobile money escrow settlement"
                : "Dejinta degdegga ah ee mobile money aamin ah"}
            </p>
            <div className="flex flex-wrap gap-2.5 items-center">
              <span className="px-3.5 py-2 rounded-lg bg-[#EFF4FF] dark:bg-[#242424] text-xs sm:text-[13px] font-bold text-[#03045E] dark:text-[#E1EAFF] border border-[#CCCBD0] dark:border-[#3D3D3D]">
                EVC Plus
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-[#EFF4FF] dark:bg-[#242424] text-xs sm:text-[13px] font-bold text-[#03045E] dark:text-[#E1EAFF] border border-[#CCCBD0] dark:border-[#3D3D3D]">
                ZAAD
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-[#EFF4FF] dark:bg-[#242424] text-xs sm:text-[13px] font-bold text-[#03045E] dark:text-[#E1EAFF] border border-[#CCCBD0] dark:border-[#3D3D3D]">
                SAHAL
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-[#F4F5F7] dark:bg-[#242424] text-xs sm:text-[13px] font-bold text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D]">
                {lang === "en" ? "Cash On Delivery" : "Lacag Cadaan ah"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM COPYRIGHT & SOCIAL BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed gap-4">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <strong className="text-[#171717] dark:text-white">Anzaloti</strong> —{" "}
          {lang === "en"
            ? "Multi-Vendor E-Commerce Marketplace. All rights reserved."
            : "Suuqa Ganacsiga ee Dukaamada Badan. Xuquuqda oo dhan way dhowran tahay."}
        </p>

        {/* Social Icons */}
        <div className="flex items-center gap-3">
          <span className="text-[#171717] dark:text-white font-bold mr-2">
            {lang === "en" ? "Follow Us:" : "Naga Raac:"}
          </span>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Facebook aria-hidden="true" className="w-[16px] h-[16px]" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Twitter"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Twitter aria-hidden="true" className="w-[16px] h-[16px]" />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Instagram aria-hidden="true" className="w-[16px] h-[16px]" />
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Youtube aria-hidden="true" className="w-[16px] h-[16px]" />
          </a>
        </div>
      </div>
    </footer>
  );
}
