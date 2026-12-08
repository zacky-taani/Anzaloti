"use client";

import ThemeToggle from "@/components/theme/ThemeToggle";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import { useLanguageStore } from "@/lib/i18n";

export default function DeliveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = useLanguageStore((state) => state.lang);

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#171717] text-[#171717] dark:text-white transition-colors duration-150 font-sans">
      <header className="h-16 border-b border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] px-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 transition-colors duration-150">
        <div className="flex items-center gap-2.5 min-w-0">
          <AnzalotiLogo href="/delivery" size="sm" />
          <span className="hidden sm:inline-block text-[11px] font-medium text-[#6B7280] dark:text-[#9A9FA5] border-l border-[#CCCBD0] dark:border-[#3D3D3D] pl-2.5 truncate">
            {lang === "so" ? "Hawlaha & Qaybinta Gaadiidka" : "Fleet Operations & Dispatch"}
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <ThemeToggle />
          <span className="hidden sm:inline-flex badge-status badge-success whitespace-nowrap">
            {lang === "so" ? "Khadka Ku Jira & Diyaar" : "Online & Available"}
          </span>
        </div>
      </header>
      <main className="p-4 sm:p-6 max-w-4xl mx-auto">{children}</main>
    </div>
  );
}
