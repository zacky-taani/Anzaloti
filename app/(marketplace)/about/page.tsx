"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Store,
  Truck,
  Users,
} from "lucide-react";

export default function AboutPage() {
  const lang = useLanguageStore((state) => state.lang);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#EFF4FF] text-[#03045E] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            <ShieldCheck aria-hidden="true" className="w-[16px] h-[16px] text-[#FE974A]" />
            <span>{lang === "en" ? "About Anzaloti Marketplace" : "Nagu Saabsan Anzaloti"}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#171717] tracking-tight leading-tight">
            {lang === "en"
              ? "Connecting Somali Households With Verified Multi-Vendor Shops"
              : "Isku Xirka Qoysaska Soomaaliyeed Iyo Dukaamada La Hubiyay"}
          </h1>
          <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
            {lang === "en"
              ? "Anzaloti is a multi-vendor marketplace serving customers across Somalia. Shop electronics, fashion, furniture, groceries, and daily essentials from verified merchants, with reliable delivery and secure payments."
              : "Anzaloti waa suuq multi-vendor ah oo u adeega macaamiisha Soomaaliya. Ka iibso elektaroonig, dhar, alaabta guriga, raashin, iyo waxyaabaha maalinlaha ah ee ganacsatada la hubiyay."}
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center">
              <ShieldCheck aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-lg font-bold text-[#171717]">
              {lang === "en" ? "100% KYC Verified" : "Dukaamo La Hubiyay"}
            </h2>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Every merchant completes commercial registry and tax document validation before listing products on our marketplace."
                : "Ganacsi kasta waxaa la marsiiyaa hubin adag oo dukumentiyada ah ka hor inta uusan alaab soo gelin."}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[rgba(52,191,135,0.12)] text-[#34BF87] flex items-center justify-center">
              <Truck aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-lg font-bold text-[#171717]">
              {lang === "en" ? "Anzaloti-Delivery Fleet" : "Gaadiidka Gaarsiinta"}
            </h2>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "A distributed pool of professional couriers operating motorcycles, bajaj, and cars with 4-digit doorstep handover OTP."
                : "Darawallo xirfad leh oo leh mootooyin iyo baabuur daboosha xaafadaha oo dhan, kuna wareejiya lambarka sirta ah."}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[rgba(254,151,74,0.12)] text-[#FE974A] flex items-center justify-center">
              <Store aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-lg font-bold text-[#171717]">
              {lang === "en" ? "Multi-Branch Engine" : "Maamulka Laamaha"}
            </h2>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Merchants operate separate inventory across city branches so orders are fulfilled from the nearest location with lowest transit time."
                : "Dukaanku wuxuu maamuli karaa laamo kala duwan si alaabta looga soo qaado laanta kuugu dhow."}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center">
              <HeartHandshake aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-lg font-bold text-[#171717]">
              {lang === "en" ? "Fair Community Commerce" : "Ganacsi Caddaalad ah"}
            </h2>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Transparent 3% product commission and 2% delivery margin that powers fair compensation and high-dignity driver payouts."
                : "Komiishan caddaalad ah (3%) oo lagu xoojinayo ganacsiga maxalliga ah iyo dakhliga darawallada."}
            </p>
          </div>
        </div>

        {/* Story Section */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 sm:p-14 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
              {lang === "en"
                ? "Our Mission: Modernizing Somali Multi-Vendor Commerce"
                : "Hadafkayaga: Casriyeynta Ganacsiga Multi-Vendor ee Soomaaliya"}
            </h2>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "From electronics and fashion shops in Mogadishu to furniture, beauty, sports, and grocery merchants across Somalia, Anzaloti connects customers with verified stores and doorstep delivery."
                : "Laga bilaabo dukaamada elektaroonigga iyo dharka ee Muqdisho ilaa alaabta guriga, qurxinta, ciyaaraha, iyo raashinka Soomaaliya, Anzaloti waxay isku xirtaa macaamiisha iyo dukaamada la hubiyay."}
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#171717]">
                <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] text-[#34BF87] shrink-0" />
                <span>
                  {lang === "en"
                    ? "Verified shops for electronics, fashion, furniture, and groceries"
                    : "Dukaamo la hubiyay oo elektaroonig, dhar, alaabta guriga, iyo raashin ah"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#171717]">
                <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] text-[#34BF87] shrink-0" />
                <span>
                  {lang === "en"
                    ? "Same-day Anzaloti-Delivery across Mogadishu and Hargeisa"
                    : "Gaarsiin isla maalinta ah oo Anzaloti-Delivery ah Muqdisho iyo Hargeysa"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#171717]">
                <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] text-[#34BF87] shrink-0" />
                <span>
                  {lang === "en"
                    ? "Safe manual payments via EVC Plus, e-Dahab, and Premier Wallet"
                    : "Lacag-bixin aamin ah oo gacanta lagu xaqiijiyo"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#EFF4FF] dark:bg-[#242424] rounded-3xl p-8 sm:p-10 flex flex-col justify-between space-y-6 border border-[#CCCBD0] dark:border-[#3D3D3D]">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#34BF87]">
                {lang === "en" ? "Join The Platform" : "Nagu Soo Biir"}
              </span>
              <h3 className="text-xl font-black text-[#171717]">
                {lang === "en" ? "Are you a store owner or driver?" : "Ma tahay ganacsade ama darawal?"}
              </h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                {lang === "en"
                  ? "Grow your sales by opening your shop on Anzaloti or earn high flexible income as a certified courier."
                  : "Kordhi iibkaaga adigoo dukaankaaga ka furaya Anzaloti ama ka shaqeyso gaarsiinta adigoo dakhli fiican helaya."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/register/vendor"
                className="px-5 py-3 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-xs text-center transition shadow-xs"
              >
                {lang === "en" ? "Become a Vendor" : "Fur Dukaan"}
              </Link>
              <Link
                href="/courier-application"
                className="px-5 py-3 bg-[#34BF87] hover:bg-[#34BF87] text-white font-bold rounded-xl text-xs text-center transition shadow-xs"
              >
                {lang === "en" ? "Drive with Delivery" : "Noqo Darawal"}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
