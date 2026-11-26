"use client";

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
} from "lucide-react";

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const lang = useLanguageStore((state) => state.lang);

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
        {/* Vendor Sidebar */}
        <aside
          className="admin-sidebar w-72 bg-[#03045E] dark:bg-[#111317] border-r border-[#020344] dark:border-[#23252B] text-white min-h-screen p-5 sm:p-6 hidden md:flex flex-col justify-between shrink-0 font-sans transition-all duration-200 select-none shadow-xl"
        >
          <div>
            {/* Brand Logo & Title */}
            <div className="mb-8 px-2">
              <AnzalotiLogo href="/vendor" size="md" inverted />
              <span className="text-[11px] text-white/70 dark:text-[#5D626F] font-medium block mt-1.5">
                {lang === "so" ? "Xarunta & Hawlaha Ganacsatada" : "Vendor Hub & Operations"}
              </span>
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
          <header className="h-16 border-b border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#1A1A1A] px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors duration-150">
            <h2 className="text-sm font-bold text-[#6B7280] dark:text-[#A0A0A0]">
              {lang === "so" ? "Albaabka Maamulka Ganacsatada" : "Merchant Management Portal"}
            </h2>
            <div className="flex items-center gap-3 sm:gap-4">
              <ThemeToggle />
              <span className="badge-status badge-success">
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
