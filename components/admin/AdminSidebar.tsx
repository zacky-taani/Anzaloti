"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Building2,
  Truck,
  CircleDollarSign,
  Tag,
  Users,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  Star,
  UserCheck,
  HelpCircle,
  Settings,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  Package,
  Layers,
  Boxes,
} from "lucide-react";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import { useLanguageStore } from "@/lib/i18n";

export default function AdminSidebar() {
  const pathname = usePathname();
  const lang = useLanguageStore((state) => state.lang);
  const [collapsed, setCollapsed] = useState(false);
  const [ecommerceOpen, setEcommerceOpen] = useState(true);

  const isDashboardActive = pathname === "/admin" || pathname === "/dashboard";
  const isEcommerceActive =
    pathname.startsWith("/admin/products") ||
    pathname.startsWith("/admin/categories") ||
    pathname.startsWith("/vendor/inventory");

  return (
    <aside
      className={`bg-white dark:bg-[#171717] border-r border-[#CCCBD0] dark:border-[#3D3D3D] min-h-screen flex flex-col justify-between shrink-0 font-sans transition-all duration-200 select-none ${
        collapsed ? "w-20 p-3" : "w-64 p-4"
      }`}
    >
      <div className="space-y-6">
        {/* Sidebar Header with Brand Logo & Collapse Toggle */}
        <div className="flex items-center justify-between pb-2 border-b border-[#CCCBD0]/40 dark:border-[#3D3D3D]/60 min-h-[48px]">
          <AnzalotiLogo href="/admin" collapsed={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424] transition-all duration-150 active:scale-95"
          >
            {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* SECTION 1: MAIN */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-3 text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
              {lang === "en" ? "Main" : "Guud"}
            </div>
          )}

          {/* 1. Dashboard */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              isDashboardActive
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Dashboard" : "Dulmar"}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Dashboard" : "Dulmar"}</span>}
          </Link>

          {/* 2. Ecommerce Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setEcommerceOpen(!ecommerceOpen)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424] ${
                collapsed ? "justify-center" : ""
              }`}
              title={lang === "en" ? "Ecommerce" : "Ganacsiga"}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 shrink-0 text-[#2F4EFF]" />
                {!collapsed && <span>{lang === "en" ? "Ecommerce" : "Ganacsiga"}</span>}
              </div>
              {!collapsed && (
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    ecommerceOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* Submenu */}
            {ecommerceOpen && !collapsed && (
              <div className="ml-4 pl-3 border-l-2 border-[#CCCBD0]/60 dark:border-[#3D3D3D] space-y-1 my-1">
                <Link
                  href="/admin"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin"
                      ? "bg-[#2F4EFF] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "All Orders" : "Dhammaan Dalabaadka"}</span>
                </Link>

                <Link
                  href="/admin/products"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin/products"
                      ? "bg-[#2F4EFF] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "All Products" : "Dhammaan Alaabta"}</span>
                </Link>

                <Link
                  href="/admin/categories"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin/categories"
                      ? "bg-[#2F4EFF] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "Categories" : "Qaybaha"}</span>
                </Link>

                <Link
                  href="/vendor/inventory"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
                    pathname.startsWith("/vendor/inventory")
                      ? "bg-[#2F4EFF] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "Inventory & Restock" : "Kaydka & Soo Celinta"}</span>
                </Link>
              </div>
            )}
          </div>

          {/* 3. Branches */}
          <Link
            href="/vendor/branches"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname.startsWith("/vendor/branches")
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Branches" : "Laamaha"}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Branches" : "Laamaha"}</span>}
          </Link>

          {/* 4. Anzaloti-Delivery */}
          <Link
            href="/admin/couriers"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/couriers"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title="Anzaloti-Delivery"
          >
            <Truck className="w-4 h-4 shrink-0 text-[#FE974A]" />
            {!collapsed && <span>Anzaloti-Delivery</span>}
          </Link>

          {/* 5. Earnings */}
          <Link
            href="/admin/earnings"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/earnings"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Earnings & Finance" : "Dakhliga & Maaliyadda"}
          >
            <CircleDollarSign className="w-4 h-4 shrink-0 text-[#34BF87]" />
            {!collapsed && <span>{lang === "en" ? "Earnings" : "Dakhliga"}</span>}
          </Link>

          {/* 6. Promotion */}
          <Link
            href="/deals"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/deals"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Promotions & Deals" : "Qiimo Dhimisyada"}
          >
            <Tag className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Promotion" : "Xayeysiinta"}</span>}
          </Link>

          {/* 7. Customer / Shops */}
          <Link
            href="/admin/shops"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/shops"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Verified Merchants & Customers" : "Macaamiisha & Ganacsatada"}
          >
            <Users className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Customer & Shops" : "Macaamiisha & Dukaamada"}</span>}
          </Link>

          {/* 8. Message Center */}
          <Link
            href="/contact"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/contact"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Message Center" : "Xarunta Fariimaha"}
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Message Center" : "Fariimaha"}</span>}
          </Link>
        </div>

        {/* SECTION 2: PRODUCT & OPERATIONS */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-3 text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
              {lang === "en" ? "Product & Operations" : "Alaabta & Howlgallada"}
            </div>
          )}

          {/* Return Requests */}
          <Link
            href="/admin/disputes"
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/disputes"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Return Requests" : "Codsiyada Soo Celinta"}
          >
            <div className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4 shrink-0 text-[#FF4747]" />
              {!collapsed && <span>{lang === "en" ? "Return Requests" : "Soo Celinta"}</span>}
            </div>
            {!collapsed && (
              <span className="w-5 h-5 rounded-full bg-[#FF4747] text-white font-extrabold text-[10px] flex items-center justify-center">
                2
              </span>
            )}
          </Link>

          {/* Disputes */}
          <Link
            href="/admin/disputes"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/disputes"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Disputes Center" : "Xallinta Dacwadaha"}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Disputes" : "Dacwadaha"}</span>}
          </Link>

          {/* Reviews */}
          <Link
            href="/search"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/search"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Reviews" : "Faallooyinka"}
          >
            <Star className="w-4 h-4 shrink-0 text-amber-400" />
            {!collapsed && <span>{lang === "en" ? "Reviews" : "Faallooyinka"}</span>}
          </Link>
        </div>

        {/* SECTION 3: ACCOUNT */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-3 text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
              {lang === "en" ? "Account" : "Koontada"}
            </div>
          )}

          {/* Staff & Custom Roles */}
          <Link
            href="/admin/roles"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/roles"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Staff & Custom Roles" : "Shaqaalaha & Xilalka"}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Staff & Custom Roles" : "Shaqaalaha & Xilalka"}</span>}
          </Link>

          {/* Help & Support */}
          <Link
            href="/contact"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/contact"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Help & Support" : "Caawinaad & Taageero"}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Help & Support" : "Caawinaad"}</span>}
          </Link>

          {/* Settings */}
          <Link
            href="/admin/security"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/security"
                ? "bg-[#2F4EFF] text-white shadow-xs"
                : "text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Settings & Security" : "Habaynta & Amniga"}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Settings" : "Habaynta"}</span>}
          </Link>
        </div>
      </div>

      {/* Footer info badge */}
      {!collapsed && (
        <div className="pt-4 mt-6 border-t border-[#CCCBD0]/40 dark:border-[#3D3D3D]/60 text-[11px] text-[#6B7280] dark:text-[#9A9FA5]">
          <span className="block font-bold text-[#171717] dark:text-white">Anzaloti Platform</span>
          <span className="block text-[10px]">Secure Operations Hub</span>
        </div>
      )}
    </aside>
  );
}
