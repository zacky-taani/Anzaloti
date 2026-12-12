"use client";

import { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { Bell, Calendar, Menu } from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = useLanguageStore((state) => state.lang);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#000000] text-[#171717] dark:text-white flex font-sans transition-colors duration-150">
      {/* Sidebar */}
      <AdminSidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header matching brand.md §3.3 */}
        <header className="h-16 border-b border-[#CCCBD0] dark:border-[#222226] bg-white dark:bg-[#000000] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-30 transition-colors duration-150">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="md:hidden p-2 -ml-1 rounded-xl text-[#171717] dark:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] transition shrink-0"
            >
              <Menu aria-hidden="true" className="w-[20px] h-[20px]" />
            </button>
            <h2 className="text-xs sm:text-sm font-bold text-[#6B7280] dark:text-[#9A9FA5] truncate">
              {lang === "so" ? "Maamulka & Hawlaha Madasha" : "Platform Operations & Admin"}
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Theme Switcher */}
            <ThemeToggle />

            <button
              aria-label="Calendar"
              className="p-2 rounded-xl text-[#6B7280] dark:text-[#A0A0A0] hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] transition"
            >
              <Calendar aria-hidden="true" className="w-[20px] h-[20px]" />
            </button>
            <div className="relative">
              <button
                aria-label="Notifications"
                className="p-2 rounded-xl text-[#6B7280] dark:text-[#A0A0A0] hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] transition relative"
              >
                <Bell aria-hidden="true" className="w-[20px] h-[20px]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF4747]" />
              </button>
            </div>
            <div className="flex items-center gap-3 pl-2 border-l border-[#CCCBD0] dark:border-[#2C2C2E]">
              <div className="w-9 h-9 rounded-full bg-[#03045E] text-white font-bold flex items-center justify-center text-sm shadow-sm">
                SA
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-bold text-[#171717] dark:text-white">
                  {lang === "so" ? "Maamulaha Guud" : "System Admin"}
                </span>
                <span className="text-[10px] text-[#6B7280] dark:text-[#A0A0A0]">admin@anzaloti.com</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
