"use client";

import ThemeToggle from "@/components/theme/ThemeToggle";
import Link from "next/link";
import { Truck } from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

export default function DeliveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = useLanguageStore((state) => state.lang);

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#171717] text-[#171717] dark:text-white transition-colors duration-150 font-sans">
      <header className="h-16 border-b border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] px-6 flex items-center justify-between sticky top-0 z-30 transition-colors duration-150">
        <div className="flex items-center gap-3">
          <Link href="/delivery" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-[#03045E] flex items-center justify-center font-bold text-white shadow-sm">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-sm text-[#171717] dark:text-white block leading-tight">
                Anzaloti-Delivery
              </span>
              <span className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5] block">
                {lang === "so" ? "Hawlaha & Qaybinta Gaadiidka" : "Fleet Operations & Dispatch"}
              </span>
            </div>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <span className="badge-status badge-success">
            {lang === "so" ? "Khadka Ku Jira & Diyaar" : "Online & Available"}
          </span>
        </div>
      </header>
      <main className="p-4 sm:p-6 max-w-4xl mx-auto">{children}</main>
    </div>
  );
}
