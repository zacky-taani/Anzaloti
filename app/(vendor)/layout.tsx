"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { useLanguageStore } from "@/lib/i18n";
import {
  LayoutDashboard,
  Network,
  Users,
  Package,
  Boxes,
  ClipboardList,
  Wallet,
  Bell,
  FileText,
  ReceiptText,
  Menu,
  X,
} from "lucide-react";

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const lang = useLanguageStore((state) => state.lang);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems = [
    { label: lang === "so" ? "Hoggaanka Guud" : "Dashboard", href: "/vendor", icon: LayoutDashboard },
    { label: lang === "so" ? "Laamaha Ganacsiga" : "Branches", href: "/vendor/branches", icon: Network },
    { label: lang === "so" ? "Shaqaalaha & Xilalka" : "Staff & Roles", href: "/vendor/staff", icon: Users },
    { label: lang === "so" ? "Alaabta Suuqa" : "Products", href: "/vendor/products", icon: Package },
    { label: lang === "so" ? "Bakhaarka & Kaydka" : "Inventory", href: "/vendor/inventory", icon: Boxes },
    { label: lang === "so" ? "Dalabyada Macaamiisha" : "Orders", href: "/vendor/orders", icon: ClipboardList },
    { label: lang === "so" ? "Celinta & Cabashooyinka" : "Returns & Disputes", href: "/vendor/disputes", icon: ReceiptText },
    { label: lang === "so" ? "Dukumentiyada KYC" : "KYC Documents", href: "/vendor/documents", icon: FileText },
    { label: lang === "so" ? "Dakhliga & Lacagaha" : "Earnings", href: "/vendor/earnings", icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#000000] text-[#171717] dark:text-white font-sans transition-colors duration-150">
      <div className="flex">
        {/* Mobile Backdrop */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] md:hidden"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Vendor Sidebar (Desktop sticky + Mobile drawer) */}
        <aside
          className={`admin-sidebar w-72 bg-white dark:bg-[#000000] border-r border-[#CCCBD0] dark:border-[#222226] text-[#171717] dark:text-white min-h-screen p-5 sm:p-6 flex-col justify-between shrink-0 font-sans transition-all duration-200 select-none shadow-sm overflow-y-auto ${
            mobileNavOpen
              ? "fixed inset-y-0 left-0 z-50 flex md:sticky md:top-0 md:h-screen"
              : "hidden md:flex md:sticky md:top-0 md:h-screen"
          }`}
        >
          <div>
            {/* Brand Logo & Title */}
            <div className="mb-8 px-2 flex items-start justify-between gap-2 pb-4 border-b border-[#CCCBD0]/70 dark:border-[#222226]">
              <div>
                <AnzalotiLogo href="/vendor" size="sm" />
                <span className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] font-medium block mt-1.5">
                  {lang === "so" ? "Xarunta & Hawlaha Ganacsatada" : "Vendor Hub & Operations"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close vendor navigation"
                className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#171717] bg-[#F4F5F7] hover:bg-[#EFF4FF] dark:text-[#A1A1AA] dark:hover:text-white dark:bg-[#18181B] transition shrink-0"
              >
                <X aria-hidden="true" className="w-[16px] h-[16px]" />
              </button>
            </div>

            {/* Navigation Menu */}
            <div className="text-[11px] font-bold text-[#6B7280] dark:text-[#71717A] uppercase tracking-wider mb-2.5 px-3.5">
              {lang === "so" ? "Hawlaha Dukaanka" : "Store Operations"}
            </div>
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = pathname === item.href.split("#")[0];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                      isActive
                        ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                        : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
                    }`}
                  >
                    <item.icon aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Quick Support Badge */}
          <div className="p-4 bg-[#F4F5F7] dark:bg-[#18181B] border border-[#CCCBD0] dark:border-[#222226] rounded-2xl text-xs">
            <span className="font-bold text-[#171717] dark:text-white block">
              {lang === "so" ? "Taageerada Ganacsatada 24/7" : "24/7 Merchant Support"}
            </span>
            <span className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] mt-0.5 block">+252 61 500 0000</span>
          </div>
        </aside>

        {/* Main Header & Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-[#CCCBD0] dark:border-[#222226] bg-white dark:bg-[#000000] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-30 transition-colors duration-150">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open vendor navigation"
                className="md:hidden p-2 -ml-1 rounded-xl text-[#171717] dark:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] transition shrink-0"
              >
                <Menu aria-hidden="true" className="w-[20px] h-[20px]" />
              </button>
              <h2 className="text-xs sm:text-sm font-bold text-[#6B7280] dark:text-[#A0A0A0] truncate">
                {lang === "so" ? "Albaabka Maamulka Ganacsatada" : "Merchant Management Portal"}
              </h2>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <ThemeToggle />
              <span className="hidden sm:inline-flex badge-status badge-success whitespace-nowrap">
                {lang === "so" ? "Dukaan La Xaqiijiyey" : "Verified Store"}
              </span>
              <button
                aria-label="Notifications"
                className="p-2 rounded-xl text-[#6B7280] dark:text-[#A0A0A0] hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] transition relative"
              >
                <Bell aria-hidden="true" className="w-[16px] h-[16px]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF4747]" />
              </button>
            </div>
          </header>
          <main className="p-4 sm:p-8 flex-1 bg-[#F4F5F7] dark:bg-[#000000] transition-colors duration-150">{children}</main>
        </div>
      </div>
    </div>
  );
}
