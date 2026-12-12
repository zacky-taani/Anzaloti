"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Boxes,
  Layers,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Banknote,
  ClipboardList,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Package,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import { useLanguageStore } from "@/lib/i18n";

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function AdminSidebar({
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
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
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`admin-sidebar no-scrollbar overflow-y-auto overscroll-contain bg-white dark:bg-[#000000] border-r border-[#CCCBD0] dark:border-[#222226] text-[#171717] dark:text-white flex-col justify-between shrink-0 font-sans transition-all duration-200 select-none shadow-sm ${
          mobileOpen
            ? "fixed inset-y-0 left-0 z-50 flex w-[280px] p-5 md:sticky md:top-0 md:h-screen"
            : "hidden md:flex md:sticky md:top-0 md:h-screen"
        } ${collapsed ? "md:w-20 md:p-3.5" : "md:w-[280px] md:p-5 lg:p-6"}`}
      >
      <div className="space-y-7">
        {/* Sidebar Header with Brand Logo & Collapse Toggle */}
        <div className="flex items-center justify-between pb-4 border-b border-[#CCCBD0]/70 dark:border-[#222226] min-h-[52px]">
          <Link href="/admin" className="flex flex-col gap-0.5 select-none group">
            <AnzalotiLogo href="" size="sm" collapsed={collapsed} />
            {!collapsed && (
              <span className="text-[10px] font-medium text-[#6B7280] dark:text-[#A1A1AA] pl-0.5">
                Platform Admin
              </span>
            )}
          </Link>

          <div className="flex items-center gap-1.5">
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#171717] bg-[#F4F5F7] hover:bg-[#EFF4FF] dark:text-[#A1A1AA] dark:hover:text-white dark:bg-[#18181B] transition"
              >
                <X aria-hidden="true" className="w-[16px] h-[16px]" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden md:flex w-8 h-8 rounded-lg items-center justify-center text-[#6B7280] hover:text-[#03045E] bg-[#F4F5F7] hover:bg-[#EFF4FF] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#222226] border border-[#CCCBD0] dark:border-[#222226] transition-all duration-150 active:scale-95"
            >
              {collapsed ? <ChevronsRight aria-hidden="true" className="w-[16px] h-[16px]" /> : <ChevronsLeft aria-hidden="true" className="w-[16px] h-[16px]" />}
            </button>
          </div>
        </div>

        {/* Back to Home / Storefront Link */}
        <Link
          href="/"
          title={lang === "en" ? "Back to Home" : "Ku Noqo Hoyga"}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold leading-relaxed tracking-[0.01em] text-[#171717] bg-[#F4F5F7] hover:bg-[#EFF4FF] hover:text-[#03045E] dark:text-white dark:bg-[#18181B] dark:hover:bg-[#222226] border border-[#CCCBD0] dark:border-[#222226] transition-all duration-150 group active:scale-[0.98] ${
            collapsed ? "justify-center px-0" : ""
          }`}
        >
          <ArrowLeft aria-hidden="true" className="w-[16px] h-[16px] shrink-0 group-hover:-translate-x-0.5 transition-transform" />
          {!collapsed && <span>{lang === "en" ? "Back to Home" : "Ku Noqo Hoyga"}</span>}
        </Link>

        {/* SECTION 1: MAIN */}
        <div className="space-y-2">
          {!collapsed && (
            <div className="px-3.5 text-xs font-bold text-[#6B7280] dark:text-[#71717A] uppercase tracking-widest mb-3">
              {lang === "en" ? "Main" : "Guud"}
            </div>
          )}

          {/* 1. Dashboard */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              isDashboardActive
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Dashboard" : "Dulmar"}
          >
            <LayoutDashboard aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Dashboard" : "Dulmar"}</span>}
          </Link>

          {/* 2. Ecommerce Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setEcommerceOpen(!ecommerceOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B] ${
                collapsed ? "justify-center" : ""
              }`}
              title={lang === "en" ? "Ecommerce" : "Ganacsiga"}
            >
              <div className="flex items-center gap-3.5">
                <ShoppingBag aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
                {!collapsed && <span>{lang === "en" ? "Ecommerce" : "Ganacsiga"}</span>}
              </div>
              {!collapsed && (
                <ChevronDown aria-hidden="true"
                  className={`w-[16px] h-[16px] transition-transform duration-200 text-[#6B7280] dark:text-[#A1A1AA] ${
                    ecommerceOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* Submenu */}
            {ecommerceOpen && !collapsed && (
              <div className="ml-5 pl-4 border-l-2 border-[#CCCBD0] dark:border-[#222226] space-y-1.5 my-2">
                <Link
                  href="/admin"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin"
                      ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                      : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
                  }`}
                >
                  <ClipboardList size={16} aria-hidden="true" />
                  <span>{lang === "en" ? "All Orders" : "Dhammaan Dalabaadka"}</span>
                </Link>

                <Link
                  href="/admin/products"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin/products"
                      ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                      : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
                  }`}
                >
                  <Package size={16} aria-hidden="true" />
                  <span>{lang === "en" ? "All Products" : "Dhammaan Alaabta"}</span>
                </Link>

                <Link
                  href="/admin/categories"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname === "/admin/categories"
                      ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                      : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
                  }`}
                >
                  <Layers size={16} aria-hidden="true" />
                  <span>{lang === "en" ? "Categories" : "Qaybaha"}</span>
                </Link>

                <Link
                  href="/vendor/inventory"
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
                    pathname.startsWith("/vendor/inventory")
                      ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                      : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
                  }`}
                >
                  <Boxes size={16} aria-hidden="true" />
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
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Branches" : "Laamaha"}
          >
            <Store aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Branches" : "Laamaha"}</span>}
          </Link>

          {/* 4. Anzaloti-Delivery */}
          <Link
            href="/admin/couriers"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/couriers"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title="Anzaloti-Delivery"
          >
            <Truck aria-hidden="true" className="w-[24px] h-[24px] shrink-0 text-[#FE974A]" />
            {!collapsed && <span>Anzaloti-Delivery</span>}
          </Link>

          {/* 5. Earnings */}
          <Link
            href="/admin/earnings"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/earnings"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Earnings & Finance" : "Dakhliga & Maaliyadda"}
          >
            <Banknote aria-hidden="true" className="w-[24px] h-[24px] shrink-0 text-[#34BF87]" />
            {!collapsed && <span>{lang === "en" ? "Earnings" : "Dakhliga"}</span>}
          </Link>

          {/* 6. Promotion */}
          <Link
            href="/deals"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/deals"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Promotions & Deals" : "Qiimo Dhimisyada"}
          >
            <Tag aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Promotion" : "Xayeysiinta"}</span>}
          </Link>

          {/* 7. Customer / Shops */}
          <Link
            href="/admin/shops"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/shops"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Verified Merchants & Customers" : "Macaamiisha & Ganacsatada"}
          >
            <Users aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Customer & Shops" : "Macaamiisha & Dukaamada"}</span>}
          </Link>

          {/* 8. Message Center */}
          <Link
            href="/contact"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/contact"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Message Center" : "Xarunta Fariimaha"}
          >
            <MessageSquare aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Message Center" : "Fariimaha"}</span>}
          </Link>
        </div>

        {/* SECTION 2: PRODUCT & OPERATIONS */}
        <div className="space-y-2">
          {!collapsed && (
            <div className="px-3.5 text-xs font-bold text-[#6B7280] dark:text-[#71717A] uppercase tracking-widest mb-3">
              {lang === "en" ? "Product & Operations" : "Alaabta & Howlgallada"}
            </div>
          )}

          {/* Return Requests */}
          <Link
            href="/admin/disputes"
            className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/disputes"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Return Requests" : "Codsiyada Soo Celinta"}
          >
            <div className="flex items-center gap-3.5">
              <RotateCcw aria-hidden="true" className="w-[24px] h-[24px] shrink-0 text-[#FF4747]" />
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
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Disputes Center" : "Xallinta Dacwadaha"}
          >
            <ShieldAlert aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Disputes" : "Dacwadaha"}</span>}
          </Link>

          {/* Reviews */}
          <Link
            href="/search"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/search"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Reviews" : "Faallooyinka"}
          >
            <Star aria-hidden="true" className="w-[24px] h-[24px] shrink-0 text-[var(--color-accent-orange)]" />
            {!collapsed && <span>{lang === "en" ? "Reviews" : "Faallooyinka"}</span>}
          </Link>
        </div>

        {/* SECTION 3: ACCOUNT */}
        <div className="space-y-2">
          {!collapsed && (
            <div className="px-3.5 text-xs font-bold text-[#6B7280] dark:text-[#71717A] uppercase tracking-widest mb-3">
              {lang === "en" ? "Account" : "Koontada"}
            </div>
          )}

          {/* Staff & Custom Roles */}
          <Link
            href="/admin/roles"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/roles"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Staff & Custom Roles" : "Shaqaalaha & Xilalka"}
          >
            <UserCheck aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Staff & Custom Roles" : "Shaqaalaha & Xilalka"}</span>}
          </Link>

          {/* Help & Support */}
          <Link
            href="/contact"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/contact"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Help & Support" : "Caawinaad & Taageero"}
          >
            <HelpCircle aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Help & Support" : "Caawinaad"}</span>}
          </Link>

          {/* Settings */}
          <Link
            href="/admin/security"
            className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold leading-relaxed tracking-[0.01em] transition-all duration-150 active:scale-[0.98] ${
              pathname === "/admin/security"
                ? "sidebar-active-pill bg-[#EFF4FF] text-[#03045E] border border-[#E1EAFF] shadow-xs font-bold dark:!bg-[#03045E] dark:text-white dark:border-[#03045E]"
                : "text-[#171717]/80 hover:text-[#03045E] hover:bg-[#F4F5F7] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181B]"
            } ${collapsed ? "justify-center" : ""}`}
            title={lang === "en" ? "Settings & Security" : "Habaynta & Amniga"}
          >
            <Settings aria-hidden="true" className="w-[24px] h-[24px] shrink-0" />
            {!collapsed && <span>{lang === "en" ? "Settings" : "Habaynta"}</span>}
          </Link>
        </div>
      </div>

      {/* Footer info badge */}
      {!collapsed && (
        <div className="pt-4 mt-6 border-t border-[#CCCBD0]/70 dark:border-[#222226] text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
          <span className="block font-bold text-[#171717] dark:text-white">Anzaloti Platform</span>
          <span className="block text-[10px] text-[#6B7280] dark:text-[#71717A]">Secure Operations Hub</span>
        </div>
      )}
    </aside>
    </>
  );
}
