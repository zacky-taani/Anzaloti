"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  DollarSign,
  FolderTree,
  KeyRound,
  Package,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Shops & KYC", href: "/shops", icon: ShieldCheck },
    { label: "Product approvals", href: "/products", icon: Package },
    { label: "Categories", href: "/categories", icon: FolderTree },
    { label: "Payment verification", href: "/payments", icon: CreditCard },
    { label: "Disputes", href: "/disputes", icon: ShieldAlert },
    { label: "Couriers & fleet", href: "/couriers", icon: Truck },
    { label: "Finance & payouts", href: "/earnings", icon: DollarSign },
    { label: "Platform roles", href: "/roles", icon: KeyRound },
    { label: "Account security", href: "/security", icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#CCCBD0] min-h-screen flex flex-col justify-between p-4 shrink-0 font-sans">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-3 py-4 mb-4">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2F4EFF] flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              A
            </div>
            <span className="text-xl font-black text-[#171717] tracking-tight">Anzaloti</span>
          </Link>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EFF4FF] text-[#2F4EFF] uppercase">
            Admin
          </span>
        </div>

        {/* Main Navigation Group */}
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">
            Main
          </div>
          {navItems.map((item, idx) => (
            <div key={idx}>
              <Link
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                  pathname === item.href
                    ? "bg-[#2F4EFF] text-white"
                    : "text-[#6B7280] hover:text-[#171717] hover:bg-[#F4F5F7]"
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-[#CCCBD0] pt-4 text-[11px] text-[#6B7280]">Secure platform operations</div>
    </aside>
  );
}
