"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Store,
  Truck,
  DollarSign,
  Tag,
  Users,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  Star,
  UserCog,
  HelpCircle,
  Settings,
  ChevronDown,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    {
      label: "Ecommerce",
      icon: ShoppingBag,
      children: [
        { label: "Shops & KYC", href: "/admin/shops" },
        { label: "All Orders", href: "/admin/orders" },
        { label: "All Products", href: "/admin/products" },
        { label: "Categories", href: "/admin/categories" },
        { label: "Inventory", href: "/admin/inventory" },
      ],
    },
    { label: "Branches", href: "/admin/branches", icon: Store },
    { label: "Anzaloti-Delivery", href: "/admin/delivery", icon: Truck },
    { label: "Couriers & Fleet", href: "/couriers", icon: Truck },
    { label: "Roles & Staff", href: "/roles", icon: UserCog },
    { label: "Earnings", href: "/admin/earnings", icon: DollarSign },
    { label: "Promotion", href: "/admin/promotions", icon: Tag },
    { label: "Customer", href: "/admin/customers", icon: Users },
    { label: "Message Center", href: "/admin/messages", icon: MessageSquare },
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
              {item.children ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-[#171717] hover:bg-[#F4F5F7] transition cursor-pointer">
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 text-[#6B7280]" />
                      <span>{item.label}</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />
                  </div>
                  <div className="pl-9 space-y-1">
                    {item.children.map((sub, sIdx) => {
                      const isActive = pathname === sub.href;
                      return (
                        <Link
                          key={sIdx}
                          href={sub.href}
                          className={`block px-3 py-2 rounded-xl text-xs font-bold transition ${
                            isActive
                              ? "bg-[#E1EAFF] text-[#2F4EFF]"
                              : "text-[#6B7280] hover:text-[#171717] hover:bg-[#F4F5F7]"
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <Link
                  href={item.href || "#"}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                    pathname === item.href
                      ? "bg-[#2F4EFF] text-white"
                      : "text-[#6B7280] hover:text-[#171717] hover:bg-[#F4F5F7]"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              )}
            </div>
          ))}
        </div>

        {/* Product & Operations */}
        <div className="mt-6 space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">
            Product & Operations
          </div>
          <Link
            href="/admin/returns"
            className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-[#6B7280] hover:bg-[#F4F5F7] transition"
          >
            <div className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4" />
              <span>Return Requests</span>
            </div>
            <span className="w-5 h-5 rounded-full bg-[#FF4747] text-white text-[10px] font-bold flex items-center justify-center">
              2
            </span>
          </Link>
          <Link
            href="/admin/disputes"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#6B7280] hover:bg-[#F4F5F7] transition"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Disputes</span>
          </Link>
        </div>
      </div>

      {/* Account Settings */}
      <div className="pt-6 border-t border-[#CCCBD0] space-y-1">
        <Link
          href="/admin/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:text-[#171717] hover:bg-[#F4F5F7] transition"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
