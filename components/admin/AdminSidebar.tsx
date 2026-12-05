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
  ArrowLeft,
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
      className={`admin-sidebar no-scrollbar sticky top-0 h-screen overflow-y-auto overscroll-contain bg-[#03045E] dark:bg-[#111317] border-r border-[#020344] dark:border-[#23252B] flex flex-col justify-between shrink-0 font-sans transition-all duration-200 select-none shadow-xl ${
        collapsed ? "w-20 p-3.5" : "w-[280px] p-5 sm:p-6"
      }`}
    >
      <div className="space-y-7">
        {/* Sidebar Header with Brand Logo & Collapse Toggle */}
        <div className="flex items-center justify-between pb-4 border-b border-white/15 dark:border-[#23252B] min-h-[52px]">
          <Link href="/admin" className="flex items-center gap-3 select-none group">
            {/* Logo Badge: White in Light Mode, Brand Blue with subtle glow in Dark Mode */}
            <div className="w-9 h-9 rounded-xl bg-white text-[#03045E] dark:bg-[#03045E] dark:text-white dark:border dark:border-[#2E4A9E]/40 font-black flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden transition-transform duration-150 group-active:scale-95">
              <span className="relative z-10 tracking-tighter text-lg">A</span>
            </div>
            {!collapsed && (
              <div className="flex flex-col leading-none">
                <span className="text-xl font-black tracking-tight text-white">
                  Anzaloti
                </span>
                <span className="text-[10px] font-medium text-white/60 dark:text-[#5D626F] mt-0.5">
                  Platform Admin
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white bg-white/10 hover:bg-white/20 dark:bg-transparent dark:text-[#6B7280] dark:hover:text-white dark:hover:bg-[#1A1C23] border border-transparent dark:border-[#23252B] transition-all duration-150 active:scale-95"
          >
            {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Back to Home / Storefront Link */}
        <Link
          href="/"
          title={lang === "en" ? "Back to Home" : "Ku Noqo Hoyga"}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold leading-relaxed tracking-[0.01em] text-white bg-white/10 hover:bg-white/20 dark:bg-[#171920] dark:hover:bg-[#1F222C] border border-white/15 dark:border-[#2A2D36] transition-all duration-150 group active:scale-[0.98] ${
            collapsed ? "justify-center px-0" : ""
          }`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0 group-hover:-translate-x-0.5 transition-transform" />
          {!collapsed && <span>{lang === "en" ? "Back to Home" : "Ku Noqo Hoyga"}</span>}
        </Link>

        {/* SECTION 1: MAIN */}
        <div className="space-y-2">
          {!collapsed && (
            <div className="px-3.5 text-xs font-bold text-white/60 dark:text-[#71717A] uppercase tracking-widest mb-3">
              {lang === "en" ? "Main" : "Guud"}
            </div>
          )}

          {/* 1. Dashboard */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              isDashboardActive
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Dashboard" : "Dulmar"}
          >
            <LayoutDashboard className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Dashboard" : "Dulmar"}</span>}
          </Link>

          {/* 2. Ecommerce Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setEcommerceOpen(!ecommerceOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23] ${
                collapsed ? "justify-center" : ""
              }`}
              title={lang === "en" ? "Ecommerce" : "Ganacsiga"}
            >
              <div className="flex items-center gap-3.5">
                <ShoppingBag className="w-[18px] h-[18px] shrink-0 text-white/90 dark:text-[#A1A1AA]" />
                {!collapsed && <span>{lang === "en" ? "Ecommerce" : "Ganacsiga"}</span>}
              </div>
              {!collapsed && (
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 text-white/70 dark:text-[#6B7280] ${
                    ecommerceOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* Submenu */}
            {ecommerceOpen && !collapsed && (
              <div className="ml-5 pl-4 border-l-2 border-white/20 dark:border-[#23252B] space-y-1.5 my-2">
                <Link
                  href="/admin"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin"
                      ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                      : "text-white/80 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "All Orders" : "Dhammaan Dalabaadka"}</span>
                </Link>

                <Link
                  href="/admin/products"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin/products"
                      ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                      : "text-white/80 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "All Products" : "Dhammaan Alaabta"}</span>
                </Link>

                <Link
                  href="/admin/categories"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin/categories"
                      ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                      : "text-white/80 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{lang === "en" ? "Categories" : "Qaybaha"}</span>
                </Link>

                <Link
                  href="/vendor/inventory"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname.startsWith("/vendor/inventory")
                      ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                      : "text-white/80 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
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
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname.startsWith("/vendor/branches")
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Branches" : "Laamaha"}
          >
            <Building2 className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Branches" : "Laamaha"}</span>}
          </Link>

          {/* 4. Anzaloti-Delivery */}
          <Link
            href="/admin/couriers"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/couriers"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title="Anzaloti-Delivery"
          >
            <Truck className="w-[18px] h-[18px] shrink-0 text-[#FE974A]" />
            {!collapsed && <span>Anzaloti-Delivery</span>}
          </Link>

          {/* 5. Earnings */}
          <Link
            href="/admin/earnings"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/earnings"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Earnings & Finance" : "Dakhliga & Maaliyadda"}
          >
            <CircleDollarSign className="w-[18px] h-[18px] shrink-0 text-[#34BF87]" />
            {!collapsed && <span>{lang === "en" ? "Earnings" : "Dakhliga"}</span>}
          </Link>

          {/* 6. Promotion */}
          <Link
            href="/deals"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/deals"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Promotions & Deals" : "Qiimo Dhimisyada"}
          >
            <Tag className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Promotion" : "Xayeysiinta"}</span>}
          </Link>

          {/* 7. Customer / Shops */}
          <Link
            href="/admin/shops"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/shops"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Verified Merchants & Customers" : "Macaamiisha & Ganacsatada"}
          >
            <Users className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Customer & Shops" : "Macaamiisha & Dukaamada"}</span>}
          </Link>

          {/* 8. Message Center */}
          <Link
            href="/contact"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/contact"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Message Center" : "Xarunta Fariimaha"}
          >
            <MessageSquare className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Message Center" : "Fariimaha"}</span>}
          </Link>
        </div>

        {/* SECTION 2: PRODUCT & OPERATIONS */}
        <div className="space-y-2">
          {!collapsed && (
            <div className="px-3.5 text-xs font-bold text-white/60 dark:text-[#71717A] uppercase tracking-widest mb-3">
              {lang === "en" ? "Product & Operations" : "Alaabta & Howlgallada"}
            </div>
          )}

          {/* Return Requests */}
          <Link
            href="/admin/disputes"
            className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/disputes"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Return Requests" : "Codsiyada Soo Celinta"}
          >
            <div className="flex items-center gap-3.5">
              <RotateCcw className="w-[18px] h-[18px] shrink-0 text-[#FF4747]" />
              {!collapsed && <span>{lang === "en" ? "Return Requests" : "Soo Celinta"}</span>}
            </div>
            {!collapsed && (
              <span className="w-5 h-5 rounded-full bg-[#FF4747] text-white font-bold text-[11px] flex items-center justify-center shadow-xs">
                2
              </span>
            )}
          </Link>

          {/* Disputes */}
          <Link
            href="/admin/disputes"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/disputes"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Disputes Center" : "Xallinta Dacwadaha"}
          >
            <ShieldAlert className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Disputes" : "Dacwadaha"}</span>}
          </Link>

          {/* Reviews */}
          <Link
            href="/search"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/search"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Reviews" : "Faallooyinka"}
          >
            <Star className="w-[18px] h-[18px] shrink-0 text-amber-400" />
            {!collapsed && <span>{lang === "en" ? "Reviews" : "Faallooyinka"}</span>}
          </Link>
        </div>

        {/* SECTION 3: ACCOUNT */}
        <div className="space-y-2">
          {!collapsed && (
            <div className="px-3.5 text-xs font-bold text-white/60 dark:text-[#71717A] uppercase tracking-widest mb-3">
              {lang === "en" ? "Account" : "Koontada"}
            </div>
          )}

          {/* Staff & Custom Roles */}
          <Link
            href="/admin/roles"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/roles"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Staff & Custom Roles" : "Shaqaalaha & Xilalka"}
          >
            <UserCheck className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Staff & Custom Roles" : "Shaqaalaha & Xilalka"}</span>}
          </Link>

          {/* Help & Support */}
          <Link
            href="/contact"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/contact"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Help & Support" : "Caawinaad & Taageero"}
          >
            <HelpCircle className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Help & Support" : "Caawinaad"}</span>}
          </Link>

          {/* Settings */}
          <Link
            href="/admin/security"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/security"
                ? "sidebar-active-pill bg-white text-[#03045E] shadow-sm dark:!bg-[#17285E] dark:text-white dark:border dark:border-[#2E4A9E]/40"
                : "text-white/85 hover:text-white hover:bg-white/10 dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#1A1C23]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Settings & Security" : "Habaynta & Amniga"}
          >
            <Settings className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Settings" : "Habaynta"}</span>}
          </Link>
        </div>
      </div>

      {/* Footer info badge */}
      {!collapsed && (
        <div className="pt-4 mt-6 border-t border-white/15 dark:border-[#23252B] text-[11px] text-white/60 dark:text-[#5D626F]">
          <span className="block font-bold text-white dark:text-[#8E929C]">Anzaloti Platform</span>
          <span className="block text-[10px] text-white/50 dark:text-[#5D626F]">Secure Operations Hub</span>
        </div>
      )}
    </aside>
  );
}
