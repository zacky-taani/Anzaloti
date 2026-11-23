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
} from "lucide-react";

export default function AuthFooter() {
  const lang = useLanguageStore((state) => state.lang);

  return (
    <footer className="w-full bg-white dark:bg-[#171717] font-sans text-[#171717] dark:text-white pt-12 border-t border-[#CCCBD0]/60 dark:border-[#3D3D3D] transition-colors">
      {/* 1. NEWSLETTER & BRAND BANNER */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-12">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#EFF4FF] via-[#F4F5F7] to-[#E1EAFF] dark:from-[#1E1E1E] dark:via-[#1A1A1A] dark:to-[#242424] border border-[#2F4EFF]/20 dark:border-[#3D3D3D] min-h-[320px] flex flex-col lg:flex-row items-center justify-between p-8 sm:p-12 lg:p-14 gap-8 shadow-xs">
          {/* Left Text & Form */}
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-xs font-semibold text-[#2F4EFF]">
              {lang === "en" ? "Anzaloti Marketplace & Delivery" : "Suuqa & Gaarsiinta Anzaloti"}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#171717] dark:text-white leading-tight tracking-tight">
              Duni aad wax walba ka heli karto, <br className="hidden sm:inline" />
              <span className="text-[#2F4EFF]">oo gacantaada ku jirta.</span>
            </h2>
            <p className="text-[#6B7280] dark:text-[#9A9FA5] text-sm sm:text-base font-medium">
              {lang === "en"
                ? "A world of everything, right in your hands. Connect with verified Somali retailers, enjoy doorstep delivery with Anzaloti-Delivery, and pay effortlessly via EVC Plus & ZAAD."
                : "Dunida oo dhan, gacantaada ku jirta. Ku xirnow ganacsatada la aaminsan yahay ee Soomaaliyeed, ku raaxayso gaarsiinta gurigaaga ee Anzaloti-Delivery, oo ku bixi si fudud EVC Plus & ZAAD."}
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
                placeholder={
                  lang === "en"
                    ? "Enter your email for exclusive deals..."
                    : "Geli emailkaaga si aad u hesho qiimo dhimis..."
                }
                className="w-full px-4 text-xs sm:text-sm text-[#171717] dark:text-white outline-none bg-transparent placeholder-[#6B7280] dark:placeholder-[#9A9FA5]"
              />
              <button
                type="submit"
                className="bg-[#2F4EFF] hover:bg-[#253ecb] transition text-white px-6 py-2.5 sm:px-8 sm:py-3 rounded-full font-bold text-xs sm:text-sm shrink-0 shadow-md shadow-[#2F4EFF]/20"
              >
                {lang === "en" ? "Subscribe" : "Is-qor"}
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
                <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">
                  {lang === "en" ? "Real-time live fleet tracking" : "Raacitaanka tooska ah ee gaadiidka"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-black text-[#171717] dark:text-white block">
                  {lang === "en" ? "100% Escrow Protection" : "100% Lacag Bixin Aamin ah"}
                </span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">
                  {lang === "en" ? "48-Hour buyer dispute window" : "48 saacadood dacwo furasho"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF8EB] dark:bg-[#2A2219] text-[#FE974A] flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-black text-[#171717] dark:text-white block">
                  {lang === "en" ? "Verified Merchants" : "Ganacsato La Hubiyay"}
                </span>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">
                  {lang === "en" ? "National ID & KYC audited" : "Aqoonsi Qaran & Ganacsi la xaqiijiyay"}
                </span>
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
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                {lang === "en" ? "Best Prices & Deals" : "Qiimaha & Fursadaha Ugu Fiican"}
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                {lang === "en" ? "Direct from Somali merchants" : "Toos uga timid ganacsatada"}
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
                {lang === "en" ? "Cars, motorcycles & trucks" : "Baabuur, mootooyin & gaadiid"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                {lang === "en" ? "Secure Mobile Money" : "Lacag Bixin Mobile oo Aamin ah"}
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
                {lang === "en" ? "Hassle-Free Returns" : "Soo Celin Fudud oo Aan Dhib Lahayn"}
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                {lang === "en" ? "Fair mediation & refunds" : "Dhex-dhexaadin & lacag-celin"}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F5F7] dark:bg-[#242424] hover:shadow-md transition-shadow rounded-2xl p-5 flex items-center gap-4 border border-[#CCCBD0]/50 dark:border-[#3D3D3D]">
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#2F4EFF]/20 text-[#2F4EFF] flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717] dark:text-white leading-snug">
                {lang === "en" ? "24/7 Local Support" : "Taageero Maxalli ah 24/7"}
              </h4>
              <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-0.5">
                {lang === "en" ? "Bilingual English & Somali" : "Laba-luqadood: Soomaali & Ingiriis"}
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
                <span className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider font-bold">
                  {lang === "en" ? "Marketplace" : "Suuqa Ganacsiga"}
                </span>
              </div>
            </Link>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed max-w-sm">
              {lang === "en"
                ? "A multi-vendor e-commerce platform connecting trusted merchants across Mogadishu, Hargeisa, and Kismayo."
                : "Suuqa ganacsiga ee dukaamada badan oo isku xiraya ganacsatada la aaminsan yahay ee Muqdisho, Hargeysa, iyo Kismaayo."}
            </p>
            <div className="space-y-2 text-xs text-[#171717] dark:text-white">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2F4EFF] shrink-0" />
                <span>
                  {lang === "en"
                    ? "KM4 Commerce Center, Mogadishu, Somalia"
                    : "Xarunta Ganacsiga KM4, Muqdisho, Soomaaliya"}
                </span>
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
              {lang === "en" ? "Marketplace" : "Suuqa"}
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] font-semibold">
              <li>
                <Link href="/search" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Browse Catalog" : "Baadh Badeecadaha"}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "All Categories" : "Dhammaan Qaybaha"}
                </Link>
              </li>
              <li>
                <Link href="/shops" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Merchant Shops" : "Dukaamada Ganacsatada"}
                </Link>
              </li>
              <li>
                <Link href="/deals" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Daily Deals" : "Qiimo Dhimista Maalinlaha"}
                </Link>
              </li>
              <li>
                <Link href="/order-tracking" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Order Tracking" : "Raadinta Dalabka"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "My Account" : "Koontadayda"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Business & Portals */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              {lang === "en" ? "Portals" : "Xarumaha"}
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] font-semibold">
              <li>
                <Link href="/vendor" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Vendor Hub" : "Xarunta Ganacsadaha"}
                </Link>
              </li>
              <li>
                <Link href="/register/vendor" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Apply as Vendor" : "Codso Inaad Noqoto Ganacsade"}
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Courier Portal" : "Xarunta Gaarsiiyaha"}
                </Link>
              </li>
              <li>
                <Link href="/courier-application" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Join Fleet Network" : "Ku Biir Gaadiidka Gaarsiinta"}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Admin Operations" : "Maamulka Guud"}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Portal Sign In" : "Gal Xarunta"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Corporate & Policy */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              {lang === "en" ? "Corporate" : "Shirkadda"}
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] font-semibold">
              <li>
                <Link href="/about" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "About Anzaloti" : "Nagu Saabsan"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Contact & Help" : "Xiriir & Caawinaad"}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Compare Items" : "Barbardhig Alaabta"}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Saved Wishlist" : "Waxyaabaha La Doortay"}
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#2F4EFF] dark:hover:text-[#7B96FF] transition">
                  {lang === "en" ? "Checkout Cart" : "Gaadhiga Wax-iibsiga"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Payment Methods */}
          <div>
            <h4 className="text-sm font-black text-[#171717] dark:text-white mb-4 uppercase tracking-wider">
              {lang === "en" ? "Accepted Payments" : "Lacag-bixinta La Ogolyahay"}
            </h4>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mb-3">
              {lang === "en"
                ? "Instant mobile money escrow settlement"
                : "Dejinta degdegga ah ee mobile money aamin ah"}
            </p>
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
                {lang === "en" ? "Cash On Delivery" : "Lacag Cadaan ah"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM COPYRIGHT & SOCIAL BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7280] dark:text-[#9A9FA5] gap-4">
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
