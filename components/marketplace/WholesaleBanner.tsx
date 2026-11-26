"use client";

import Link from "next/link";
import Image from "next/image";
import { Boxes, PackageCheck, Truck, ArrowRight } from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

export default function WholesaleBanner() {
  const lang = useLanguageStore((state) => state.lang);

  const benefits = [
    {
      icon: Boxes,
      iconColor: "text-[#FE974A]",
      bgColor: "bg-[#FE974A]/15",
      borderColor: "border-[#FE974A]/25",
      title: lang === "en" ? "Bulk Savings" : "Kaydka Iibsiga Badan",
      subtitle: lang === "en" ? "Better Prices" : "Qiimo Wanaagsan",
      description:
        lang === "en"
          ? "Tiered volume discounts directly from verified Somali suppliers."
          : "Qiimo dhimis heer-heer ah oo toos uga timid ganacsatada Soomaaliyeed.",
    },
    {
      icon: PackageCheck,
      iconColor: "text-[#34BF87]",
      bgColor: "bg-[#34BF87]/15",
      borderColor: "border-[#34BF87]/25",
      title: lang === "en" ? "Flexible MOQ" : "Tirada Ugu Yar oo Dabacsan",
      subtitle: lang === "en" ? "Order Your Way" : "Dalbo Sidaada",
      description:
        lang === "en"
          ? "From small merchant trial cartons to full sack & container orders."
          : "Laga bilaabo kartoonno tijaabo ah ilaa jawaanno iyo kunteenarro buuxa.",
    },
    {
      icon: Truck,
      iconColor: "text-[#03045E]",
      bgColor: "bg-[#03045E]/15",
      borderColor: "border-[#03045E]/25",
      title: lang === "en" ? "Fleet Fulfillment" : "Gaarsiinta Gaarka Ah",
      subtitle: lang === "en" ? "Dedicated Logistics" : "Gaadiid Gaar ah",
      description:
        lang === "en"
          ? "Anzaloti-Delivery dedicated trucks & vans for guaranteed freight dispatch."
          : "Gaadiidka xamuulka ee Anzaloti-Delivery oo dammaanad qaadaya xamuulkaaga.",
    },
  ];

  return (
    <section
      className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#EFF4FF] via-[#F6F8FE] to-[#E1EAFF] dark:from-[#1A1D24] dark:via-[#171717] dark:to-[#1E2028] border border-[#03045E]/25 dark:border-[#3D3D3D] shadow-lg shadow-[#03045E]/5 dark:shadow-2xl p-6 sm:p-8 lg:p-10 transition-colors duration-200"
      aria-labelledby="wholesale-pricing-heading"
    >
      {/* Brand decorative background radial glows */}
      <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-[#03045E]/10 dark:bg-[#03045E]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] bg-[#FE974A]/10 dark:bg-[#FE974A]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Heading & Subtitle */}
        <div className="lg:col-span-4 space-y-3.5">
          <h2
            id="wholesale-pricing-heading"
            className="text-2xl sm:text-3xl lg:text-[32px] font-black tracking-tight leading-tight text-[#171717] dark:text-white"
          >
            {lang === "en" ? "Wholesale Pricing " : "Qiimaha Jumladaha "}
            <br className="hidden sm:inline" />
            <span className="text-[#03045E]">{lang === "en" ? "Made Simple" : "oo Fudud"}</span>
          </h2>

          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A0AEC0] leading-relaxed max-w-sm">
            {lang === "en"
              ? "Unlock better volume pricing, simplified sourcing, and freight solutions for retail shops and commercial buyers."
              : "Ka hel qiimo dhimis weyn, soo iibsi fudud iyo adeeg gaadiid oo loogu talagalay dukaamada tafaariiqda iyo shirkadaha."}
          </p>
        </div>

        {/* Middle Column: 3 Benefit Items with Vertical Divider */}
        <div className="lg:col-span-5 lg:border-l lg:border-[#CCCBD0] dark:lg:border-white/15 lg:pl-8 space-y-4 sm:space-y-5">
          {benefits.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={`benefit-${idx}`} className="flex items-start gap-4 group">
                {/* Rounded Icon Box with brand token borders and backgrounds */}
                <div
                  className={`w-11 h-11 rounded-xl ${item.bgColor} ${item.iconColor} ${item.borderColor} border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 shadow-xs`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-bold text-base text-[#171717] dark:text-white group-hover:text-[#03045E] transition-colors">
                      {item.title}
                    </h3>
                    <span className={`text-xs font-semibold ${item.iconColor} hidden sm:inline`}>
                      • {item.subtitle}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] dark:text-white/70 mt-0.5 leading-snug">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Illustration Graphic & CTA Button */}
        <div className="lg:col-span-3 flex flex-col items-center lg:items-end justify-center gap-5 pt-2 lg:pt-0">
          {/* Wholesale Box Graphic */}
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 shrink-0 transition-transform duration-500 hover:scale-105">
            <Image
              src="/wholesale-boxes.png"
              alt={lang === "en" ? "Wholesale Logistics & Bulk Packaging" : "Xamuulka Jumladaha & Baakadaha"}
              fill
              sizes="(max-width: 640px) 144px, 176px"
              className="object-contain drop-shadow-xl"
              priority
            />
          </div>

          {/* Action CTA Button in Brand Blue (#03045E) */}
          <Link
            href="/search"
            className="w-full sm:w-auto px-7 py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-sm transition-all duration-300 shadow-lg shadow-[#03045E]/30 flex items-center justify-center gap-2 group hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{lang === "en" ? "Start Sourcing" : "Bilow Soo Iibsiga"}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
