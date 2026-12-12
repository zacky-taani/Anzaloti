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
      borderColor: "border-[#FE974A]/30",
      title: lang === "en" ? "Bulk Savings" : "Kaydka Iibsiga Badan",
      description:
        lang === "en"
          ? "Tiered volume discounts directly from verified Somali suppliers."
          : "Qiimo dhimis heer-heer ah oo toos uga timid ganacsatada Soomaaliyeed.",
    },
    {
      icon: PackageCheck,
      iconColor: "text-[#34BF87]",
      bgColor: "bg-[#34BF87]/15",
      borderColor: "border-[#34BF87]/30",
      title: lang === "en" ? "Flexible MOQ" : "Tirada Ugu Yar oo Dabacsan",
      description:
        lang === "en"
          ? "From small merchant trial cartons to full sack & container orders."
          : "Laga bilaabo kartoonno tijaabo ah ilaa jawaanno iyo kunteenarro buuxa.",
    },
    {
      icon: Truck,
      iconColor: "text-[#03045E] dark:text-[#7090FF]",
      bgColor: "bg-[#03045E]/15 dark:bg-[#03045E]/25",
      borderColor: "border-[#03045E]/30 dark:border-[#7090FF]/30",
      title: lang === "en" ? "Fleet Fulfillment" : "Gaarsiinta Gaarka Ah",
      description:
        lang === "en"
          ? "Anzaloti-Delivery dedicated trucks & vans for guaranteed freight dispatch."
          : "Gaadiidka xamuulka ee Anzaloti-Delivery oo dammaanad qaadaya xamuulkaaga.",
    },
  ];

  return (
    <section
      className="rounded-[24px] bg-white dark:bg-[#0D0D0F] border border-[#CCCBD0] dark:border-[#222226] shadow-sm min-h-[380px] p-8 sm:p-12 lg:p-16 flex items-center transition-colors duration-200"
      aria-labelledby="wholesale-pricing-heading"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Clean 2-Line Heading & Generous Spacing */}
        <div className="lg:col-span-5 space-y-6">
          <h2
            id="wholesale-pricing-heading"
            className="flex flex-col gap-3 text-3xl sm:text-[34px] lg:text-[36px] font-black tracking-[0.01em] leading-[1.35] text-[#171717] dark:text-white"
          >
            <span className="block">
              {lang === "en" ? "Wholesale Pricing" : "Qiimaha Jumladaha"}
            </span>
            <span className="block text-[#03045E] dark:text-[#7090FF]">
              {lang === "en" ? "Made Simple" : "oo Fudud"}
            </span>
          </h2>

          <p className="text-base sm:text-[17px] text-[#374151] dark:text-[#D4D4D8] leading-[1.8] tracking-[0.015em] max-w-md">
            {lang === "en"
              ? "Unlock better volume pricing, simplified sourcing, and freight solutions for retail shops and commercial buyers."
              : "Ka hel qiimo dhimis weyn, soo iibsi fudud iyo adeeg gaadiid oo loogu talagalay dukaamada tafaariiqda iyo shirkadaha."}
          </p>
        </div>

        {/* Middle Column: 3 Benefit Items with Vertical Divider */}
        <div className="lg:col-span-4 lg:border-l lg:border-[#CCCBD0] dark:lg:border-[#222226] lg:pl-8 space-y-6">
          {benefits.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={`benefit-${idx}`} className="flex items-start gap-4 group">
                <div
                  className={`w-14 h-14 rounded-2xl ${item.bgColor} ${item.iconColor} ${item.borderColor} border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105`}
                >
                  <Icon aria-hidden="true" className="w-[24px] h-[24px]" />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-bold text-lg text-[#171717] dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#4B5563] dark:text-[#A1A1AA] leading-[1.6]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Prominent Illustration Graphic & CTA Button */}
        <div className="lg:col-span-3 flex flex-col items-center lg:items-end justify-center gap-6 pt-2 lg:pt-0">
          <div className="relative w-44 h-44 sm:w-52 sm:h-52 shrink-0 transition-transform duration-500 hover:scale-105">
            <Image
              src="/wholesale-boxes.png"
              alt={lang === "en" ? "Wholesale Logistics & Bulk Packaging" : "Xamuulka Jumladaha & Baakadaha"}
              fill
              sizes="(max-width: 640px) 176px, 208px"
              className="object-contain"
              priority
            />
          </div>

          <Link
            href="/search"
            className="w-full sm:w-auto px-8 py-4 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-base transition-all duration-200 flex items-center justify-center gap-2.5 group"
          >
            <span>{lang === "en" ? "Start Sourcing" : "Bilow Soo Iibsiga"}</span>
            <ArrowRight aria-hidden="true" className="w-[20px] h-[20px] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
