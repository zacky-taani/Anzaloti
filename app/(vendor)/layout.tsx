"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

  const navItems = [
    { label: "Dashboard / Warbixin", href: "/vendor", icon: LayoutDashboard },
    { label: "Branches / Laamaha", href: "/branches", icon: Building2 },
    { label: "Staff & Roles / Shaqaalaha", href: "/staff", icon: Users },
    { label: "Products / Alaabta", href: "/vendor/products", icon: ShoppingBag },
    { label: "Inventory / Bakhaarka", href: "/inventory", icon: Boxes },
    { label: "Orders / Dalabyada", href: "/vendor#orders-fulfillment", icon: ClipboardList },
    { label: "Returns & Disputes", href: "/vendor/disputes", icon: FileText },
    { label: "KYC Documents", href: "/vendor/documents", icon: FileText },
    { label: "Earnings / Dakhliga", href: "/vendor/earnings", icon: CircleDollarSign },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#171717] font-sans">
      <div className="flex">
        {/* Vendor Sidebar */}
        <aside className="w-64 border-r border-[#CCCBD0] bg-white min-h-screen p-5 hidden md:flex flex-col justify-between shrink-0">
          <div>
            {/* Brand Logo & Title */}
            <div className="flex items-center gap-3 mb-8 px-2">
              <div className="h-9 w-9 rounded-xl bg-[#2F4EFF] flex items-center justify-center font-bold text-white text-lg shadow-sm">
                A
              </div>
              <div>
                <span className="font-extrabold text-base text-[#171717] block leading-tight">Anzaloti</span>
                <span className="text-[11px] text-[#6B7280] font-medium">Vendor Hub</span>
              </div>
            </div>

            {/* Navigation Menu */}
            <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-2 px-3">
              Store Operations
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href.split("#")[0];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? "bg-[#E1EAFF] text-[#2F4EFF] shadow-xs"
                        : "text-[#6B7280] hover:text-[#171717] hover:bg-[#F4F5F7]"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Quick Support Badge */}
          <div className="p-3.5 bg-[#EFF4FF] border border-[#E1EAFF] rounded-xl text-xs">
            <span className="font-bold text-[#2F4EFF] block">24/7 Merchant Support</span>
            <span className="text-[11px] text-[#6B7280] mt-0.5 block">+252 61 500 0000</span>
          </div>
        </aside>

        {/* Main Header & Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-[#CCCBD0] bg-white px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
            <h2 className="text-sm font-bold text-[#6B7280]">Merchant Management Portal</h2>
            <div className="flex items-center gap-4">
              <span className="badge-status badge-success">Verified Store</span>
              <button
                aria-label="Notifications"
                className="p-2 rounded-xl text-[#6B7280] hover:bg-[#F4F5F7] transition relative"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF4747]" />
              </button>
            </div>
          </header>
          <main className="p-6 sm:p-8 flex-1 bg-[#F4F5F7]">{children}</main>
        </div>
      </div>
    </div>
  );
}
