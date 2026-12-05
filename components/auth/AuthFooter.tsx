"use client";

import Link from "next/link";
import { useLanguageStore } from "@/lib/i18n";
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
  ArrowRight,
} from "lucide-react";

export default function AuthFooter() {
  const lang = useLanguageStore((state) => state.lang);

  return (
    <footer className="w-full bg-white dark:bg-black font-sans text-[#171717] dark:text-white pt-14 border-t border-[#CCCBD0] dark:border-[#222226] transition-colors">
      {/* 1. NEWSLETTER & BRAND BANNER (Pure white in light mode, crisp black in dark mode, zero gradients) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-14">
        <div className="rounded-[28px] bg-white dark:bg-[#0D0D0F] border border-[#CCCBD0] dark:border-[#222226] min-h-[380px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-16 gap-10 shadow-sm">
          {/* Left Text & Form */}
          <div className="max-w-3xl space-y-6">
            <h2 className="flex flex-col gap-3 text-3xl sm:text-[34px] lg:text-[36px] font-black text-[#171717] dark:text-white leading-[1.35] tracking-[0.01em]">
              <span className="block">Duni aad wax walba ka heli karto,</span>
              <span className="block text-[#03045E] dark:text-[#7090FF]">oo gacantaada ku jirta.</span>
            </h2>
            <p className="text-[#374151] dark:text-[#D4D4D8] text-base sm:text-[17px] font-normal leading-[1.8] tracking-[0.015em] max-w-xl">
              {lang === "en"
                ? "Connect with verified Somali retailers, enjoy doorstep delivery with Anzaloti-Delivery, and pay effortlessly via EVC Plus & ZAAD."
                : "Ku xirnow ganacsatada la aaminsan yahay ee Soomaaliyeed, ku raaxayso gaarsiinta gurigaaga ee Anzaloti-Delivery, oo ku bixi si fudud EVC Plus & ZAAD."}
            </p>

            {/* Subscribe Form */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex items-center bg-white dark:bg-[#111113] rounded-full p-2.5 max-w-[540px] shadow-sm border border-[#CCCBD0] dark:border-[#27272A]"
            >
              <div className="pl-4 text-[#6B7280] dark:text-[#A1A1AA]">
                <Send className="w-5 h-5 text-[#03045E] dark:text-[#7090FF]" />
              </div>
              <input
                type="email"
                placeholder={
                  lang === "en"
                    ? "Enter your email for exclusive deals..."
                    : "Geli emailkaaga si aad u hesho qiimo dhimis..."
                }
                className="w-full px-4 text-sm sm:text-base text-[#171717] dark:text-white outline-none bg-transparent placeholder-[#6B7280] dark:placeholder-[#71717A]"
              />
              <button
                type="submit"
                className="bg-[#03045E] hover:bg-[#020344] transition text-white px-7 py-3.5 sm:px-9 sm:py-3.5 rounded-full font-bold text-sm sm:text-base shrink-0"
              >
                {lang === "en" ? "Subscribe" : "Is-qor"}
              </button>
            </form>
          </div>

          {/* Right Quick-Access Card (Functional Storefront Shortcuts) */}
          <div className="hidden lg:flex flex-col w-[400px] shrink-0 bg-white dark:bg-[#111113] rounded-2xl border border-[#CCCBD0] dark:border-[#222226] overflow-hidden shadow-sm">
            <div className="px-6 py-4 bg-[#F4F5F7] dark:bg-[#0A0A0C] border-b border-[#CCCBD0] dark:border-[#222226] flex items-center justify-between">
              <span className="text-sm font-black text-[#171717] dark:text-white tracking-normal">
                {lang === "en" ? "Explore Marketplace" : "Sahmi Suuqa"}
              </span>
              <span className="text-xs font-bold text-[#03045E] dark:text-[#7090FF]">
                {lang === "en" ? "Direct Access" : "Si Toos Ah"}
              </span>
            </div>

            <div className="divide-y divide-[#CCCBD0]/70 dark:divide-[#222226]">
              <Link
                href="/deals"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#18181B] transition-colors group"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#171717] dark:text-white block leading-snug group-hover:text-[#03045E] dark:group-hover:text-[#7090FF] transition-colors">
                    {lang === "en" ? "Daily Flash Deals" : "Qiimo Dhimista Maalinlaha"}
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA] block leading-relaxed">
                    {lang === "en" ? "Save up to 30% on groceries & tech" : "Kaydi ilaa 30% raashinka & qalabka"}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#6B7280] dark:text-[#A1A1AA] group-hover:text-[#03045E] dark:group-hover:text-[#7090FF] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>

              <Link
                href="/shops"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#18181B] transition-colors group"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#171717] dark:text-white block leading-snug group-hover:text-[#03045E] dark:group-hover:text-[#7090FF] transition-colors">
                    {lang === "en" ? "Mogadishu & Hargeisa Shops" : "Dukaamada Muqdisho & Hargeysa"}
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA] block leading-relaxed">
                    {lang === "en" ? "Browse official multi-branch stores" : "Daawo dukaamada rasmiga ah ee laamaha leh"}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#6B7280] dark:text-[#A1A1AA] group-hover:text-[#03045E] dark:group-hover:text-[#7090FF] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>

              <Link
                href="/order-tracking"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#18181B] transition-colors group"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#171717] dark:text-white block leading-snug group-hover:text-[#03045E] dark:group-hover:text-[#7090FF] transition-colors">
                    {lang === "en" ? "Track Your Parcel" : "Raac Dalabkaaga"}
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA] block leading-relaxed">
                    {lang === "en" ? "Live route status & 4-digit handover OTP" : "Xaaladda gaadiidka & lambarka OTP-ga"}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#6B7280] dark:text-[#A1A1AA] group-hover:text-[#03045E] dark:group-hover:text-[#7090FF] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. VALUE PROPOSITION FEATURE STRIP (5 CARDS) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="bg-[#F4F5F7] dark:bg-[#0D0D0F] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#222226]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/25 text-[#03045E] dark:text-[#7090FF] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "Best Prices & Deals" : "Qiimaha & Fursadaha Ugu Fiican"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#A1A1AA] font-medium leading-[1.6]">
                {lang === "en" ? "Direct from Somali merchants" : "Toos uga timid ganacsatada"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#0D0D0F] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#222226]">
            <div className="w-12 h-12 rounded-xl bg-[#ECFFEC] dark:bg-[#152A20] text-[#34BF87] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                Anzaloti-Delivery
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#A1A1AA] font-medium leading-[1.6]">
                {lang === "en" ? "Cars, motorcycles & trucks" : "Baabuur, mootooyin & gaadiid"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#0D0D0F] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#222226]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/25 text-[#03045E] dark:text-[#7090FF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "Secure Mobile Money" : "Lacag Bixin Mobile oo Aamin ah"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#A1A1AA] font-medium leading-[1.6]">
                EVC Plus, ZAAD, SAHAL
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#0D0D0F] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#222226]">
            <div className="w-12 h-12 rounded-xl bg-[#FFF8EB] dark:bg-[#2A2219] text-[#FE974A] flex items-center justify-center shrink-0">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "Hassle-Free Returns" : "Soo Celin Fudud oo Aan Dhib Lahayn"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#A1A1AA] font-medium leading-[1.6]">
                {lang === "en" ? "Fair mediation & refunds" : "Dhex-dhexaadin & lacag-celin"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#0D0D0F] hover:shadow-md transition-shadow rounded-2xl p-6 flex items-center gap-4 border border-[#CCCBD0]/70 dark:border-[#222226]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/25 text-[#03045E] dark:text-[#7090FF] flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-[15px] text-[#171717] dark:text-white leading-snug tracking-[0.01em]">
                {lang === "en" ? "24/7 Local Support" : "Taageero Maxalli ah 24/7"}
              </h4>
              <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-[#A1A1AA] font-medium leading-[1.6]">
                {lang === "en" ? "Bilingual English & Somali" : "Laba-luqadood: Soomaali & Ingiriis"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MULTI-COLUMN SITEMAP */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 pb-16 border-b border-[#CCCBD0] dark:border-[#222226]">
          {/* Col 1: Brand Info & Contact */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-[#03045E] flex items-center justify-center font-black text-white text-xl shadow-sm">
                A
              </div>
              <div className="space-y-1">
                <span className="font-black text-xl text-[#171717] dark:text-white block leading-tight tracking-normal">Anzaloti</span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] uppercase tracking-widest font-bold block">
                  {lang === "en" ? "Marketplace" : "Suuqa Ganacsiga"}
                </span>
              </div>
            </Link>
            <p className="text-[15px] text-[#4B5563] dark:text-[#A1A1AA] leading-[1.9] tracking-[0.02em] max-w-md">
              {lang === "en"
                ? "A multi-vendor e-commerce platform connecting trusted merchants across Mogadishu, Hargeisa, and Kismayo."
                : "Suuqa ganacsiga ee dukaamada badan oo isku xiraya ganacsatada la aaminsan yahay ee Muqdisho, Hargeysa, iyo Kismaayo."}
            </p>
            <div className="space-y-4 text-[15px] text-[#171717] dark:text-[#E4E4E7] leading-[1.7] tracking-[0.015em]">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#03045E] dark:text-[#7090FF] shrink-0" />
                <span>
                  {lang === "en"
                    ? "KM4 Commerce Center, Mogadishu, Somalia"
                    : "Xarunta Ganacsiga KM4, Muqdisho, Soomaaliya"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Headphones className="w-4 h-4 text-[#03045E] dark:text-[#7090FF] shrink-0" />
                <span className="font-bold">Hotline: 1900 - 888 / +252 61 500 0000</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#03045E] dark:text-[#7090FF] shrink-0" />
                <span>support@anzaloti.com</span>
              </div>
            </div>
          </div>

          {/* Col 2: Marketplace Surfaces */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-6 uppercase tracking-widest">
              {lang === "en" ? "Marketplace" : "Suuqa"}
            </h4>
            <ul className="space-y-4 text-[15px] text-[#4B5563] dark:text-[#A1A1AA] font-medium leading-[1.7] tracking-[0.02em]">
              <li>
                <Link href="/search" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Browse Catalog" : "Baadh Badeecadaha"}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "All Categories" : "Dhammaan Qaybaha"}
                </Link>
              </li>
              <li>
                <Link href="/shops" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Merchant Shops" : "Dukaamada Ganacsatada"}
                </Link>
              </li>
              <li>
                <Link href="/deals" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Daily Deals" : "Qiimo Dhimista Maalinlaha"}
                </Link>
              </li>
              <li>
                <Link href="/order-tracking" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Order Tracking" : "Raadinta Dalabka"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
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
            <ul className="space-y-4 text-[15px] text-[#4B5563] dark:text-[#A1A1AA] font-medium leading-[1.7] tracking-[0.02em]">
              <li>
                <Link href="/vendor" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Vendor Hub" : "Xarunta Ganacsadaha"}
                </Link>
              </li>
              <li>
                <Link href="/register/vendor" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Apply as Vendor" : "Codso Inaad Noqoto Ganacsade"}
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Courier Portal" : "Xarunta Gaarsiiyaha"}
                </Link>
              </li>
              <li>
                <Link href="/courier-application" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Join Fleet Network" : "Ku Biir Gaadiidka Gaarsiinta"}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Admin Operations" : "Maamulka Guud"}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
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
            <ul className="space-y-4 text-[15px] text-[#4B5563] dark:text-[#A1A1AA] font-medium leading-[1.7] tracking-[0.02em]">
              <li>
                <Link href="/about" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "About Anzaloti" : "Nagu Saabsan"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Contact & Help" : "Xiriir & Caawinaad"}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Compare Items" : "Barbardhig Alaabta"}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
                  {lang === "en" ? "Saved Wishlist" : "Waxyaabaha La Doortay"}
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition">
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
            <p className="text-[15px] text-[#4B5563] dark:text-[#A1A1AA] leading-[1.8] tracking-[0.015em] mb-5">
              {lang === "en"
                ? "Instant mobile money escrow settlement"
                : "Dejinta degdegga ah ee mobile money aamin ah"}
            </p>
            <div className="flex flex-wrap gap-2.5 items-center">
              <span className="px-3.5 py-2 rounded-lg bg-[#EFF4FF] dark:bg-[#0D0D0F] text-xs sm:text-[13px] font-bold text-[#03045E] dark:text-[#7090FF] border border-[#CCCBD0] dark:border-[#222226]">
                EVC Plus
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-[#EFF4FF] dark:bg-[#0D0D0F] text-xs sm:text-[13px] font-bold text-[#03045E] dark:text-[#7090FF] border border-[#CCCBD0] dark:border-[#222226]">
                ZAAD
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-[#EFF4FF] dark:bg-[#0D0D0F] text-xs sm:text-[13px] font-bold text-[#03045E] dark:text-[#7090FF] border border-[#CCCBD0] dark:border-[#222226]">
                SAHAL
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-[#F4F5F7] dark:bg-[#0D0D0F] text-xs sm:text-[13px] font-bold text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#222226]">
                {lang === "en" ? "Cash On Delivery" : "Lacag Cadaan ah"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM COPYRIGHT & SOCIAL BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed gap-4">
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
            <Facebook className="w-4 h-4" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Twitter"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            className="w-8 h-8 rounded-full bg-[#03045E] text-white flex items-center justify-center hover:opacity-90 transition shadow-xs"
          >
            <Youtube className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
