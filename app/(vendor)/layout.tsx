"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { useLanguageStore } from "@/lib/i18n";
import {
  LayoutDashboard,
  Building2,
  Users,
  ShoppingBag,
  Boxes,
  ClipboardList,
  CircleDollarSign,
  Bell,
  FileText,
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
    { label: lang === "so" ? "Laamaha Ganacsiga" : "Branches", href: "/vendor/branches", icon: Building2 },
    { label: lang === "so" ? "Shaqaalaha & Xilalka" : "Staff & Roles", href: "/vendor/staff", icon: Users },
    { label: lang === "so" ? "Alaabta Suuqa" : "Products", href: "/vendor/products", icon: ShoppingBag },
    { label: lang === "so" ? "Bakhaarka & Kaydka" : "Inventory", href: "/vendor/inventory", icon: Boxes },
    { label: lang === "so" ? "Dalabyada Macaamiisha" : "Orders", href: "/vendor/orders", icon: ClipboardList },
    { label: lang === "so" ? "Celinta & Cabashooyinka" : "Returns & Disputes", href: "/vendor/disputes", icon: FileText },
    { label: lang === "so" ? "Dukumentiyada KYC" : "KYC Documents", href: "/vendor/documents", icon: FileText },
    { label: lang === "so" ? "Dakhliga & Lacagaha" : "Earnings", href: "/vendor/earnings", icon: CircleDollarSign },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#171717] text-[#171717] dark:text-white font-sans transition-colors duration-150">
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
          className={`admin-sidebar w-72 bg-[#03045E] dark:bg-[#111317] border-r border-[#020344] dark:border-[#23252B] text-white min-h-screen p-5 sm:p-6 flex-col justify-between shrink-0 font-sans transition-all duration-200 select-none shadow-xl overflow-y-auto ${
            mobileNavOpen
              ? "fixed inset-y-0 left-0 z-50 flex md:sticky md:top-0 md:h-screen"
              : "hidden md:flex md:sticky md:top-0 md:h-screen"
          }`}
        >
          <div>
            {/* Brand Logo & Title */}
            <div className="mb-8 px-2 flex items-start justify-between gap-2">
              <div>
                <AnzalotiLogo href="/vendor" size="sm" inverted />
                <span className="text-[11px] text-white/70 dark:text-[#5D626F] font-medium block mt-1.5">
                  {lang === "so" ? "Xarunta & Hawlaha Ganacsatada" : "Vendor Hub & Operations"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close vendor navigation"
                className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-white/80 hover:text-white bg-white/10 hover:bg-white/20 transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Menu */}
            <div className="text-[11px] font-bold text-white/70 dark:text-[#5D626F] uppercase tracking-wider mb-2.5 px-3.5">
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
                        ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm font-semibold dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                        : "text-white/80 hover:text-white hover:bg-white/10 dark:text-[#8E929C] dark:hover:text-white dark:hover:bg-[#1A1C23]"
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Quick Support Badge */}
          <div className="p-4 bg-white/10 dark:bg-[#1A1C23] border border-white/20 dark:border-[#23252B] rounded-2xl text-xs backdrop-blur-xs">
            <span className="font-bold text-white block">
              {lang === "so" ? "Taageerada Ganacsatada 24/7" : "24/7 Merchant Support"}
            </span>
            <span className="text-[11px] text-white/70 dark:text-[#8E929C] mt-0.5 block">+252 61 500 0000</span>
          </div>
        </aside>

        {/* Main Header & Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#1A1A1A] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-30 transition-colors duration-150">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open vendor navigation"
                className="md:hidden p-2 -ml-1 rounded-xl text-[#171717] dark:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] transition shrink-0"
              >
                <Menu className="w-5 h-5" />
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
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF4747]" />
              </button>
            </div>
          </header>
          <main className="p-4 sm:p-8 flex-1 bg-[#F4F5F7] dark:bg-[#121212] transition-colors duration-150">{children}</main>
        </div>
      </div>
    </div>
  );
}
