"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useLanguageStore } from "@/lib/i18n";
import { getRoleDashboardUrl } from "@/lib/rbac";
import { UserRole } from "@/types";
import AnzalotiLogo from "@/components/brand/AnzalotiLogo";
import { getCategoryIcon } from "@/components/ui/category-icons";
import ThemeToggle from "@/components/theme/ThemeToggle";
import {
  Check,
  ChevronDown,
  DollarSign,
  Tag,
  Globe,
  Headset,
  Heart,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Package,
  Scale,
  Search,
  ShoppingCart,
  X,
  ArrowRight,
  UserRound,
} from "lucide-react";

const CATEGORIES = [
  { id: "all", name: "All Categories", slug: "" },
  { id: "fruits", name: "Fresh Fruits", slug: "fruits" },
  { id: "vegetables", name: "Vegetables", slug: "vegetables" },
  { id: "dairy", name: "Camel Milk & Dairy", slug: "dairy" },
  { id: "meat", name: "Meat & Poultry", slug: "meat" },
  { id: "bakery", name: "Cake & Milk", slug: "cake-milk" },
  { id: "coffee-tea", name: "Coffee & Tea", slug: "coffee-tea" },
  { id: "electronics", name: "Electronics", slug: "electronics-mobile" },
  { id: "home-kitchen", name: "Home & Kitchen", slug: "home-living" },
  { id: "fashion", name: "Fashion", slug: "fashion-clothing" },
  { id: "beauty", name: "Skin Care", slug: "beauty-fragrance" },
  { id: "snacks", name: "Snacks", slug: "snack" },
].map((category) => ({ ...category, Icon: getCategoryIcon(category.slug) }));

export default function AuthHeader() {
  const router = useRouter();
  const pathname = usePathname();

  // Search and Category State
  const [categoryList, setCategoryList] = useState(CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [browseCategoriesOpen, setBrowseCategoriesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Mobile menu and localization state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const currentLang = useLanguageStore((state) => state.lang);
  const setCurrentLang = useLanguageStore((state) => state.setLang);
  const [currentCurrency, setCurrentCurrency] = useState("USD");

  // Dynamic Badges & Auth Session
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const { data: session, status: sessionStatus } = useSession();
  const sessionUser = session?.user?.id ? session.user : null;
  const dashboardHref = sessionUser ? getRoleDashboardUrl(sessionUser.role) : undefined;

  // References for outside click dismissal
  const categoryRef = useRef<HTMLDivElement>(null);
  const browseRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const currRef = useRef<HTMLDivElement>(null);

  // Load language, currency, cart, and wishlist counts
  useEffect(() => {
    function syncBadges() {
      // 1. Cart Count from the server cart, then local checkout items
      try {
        if (sessionStatus !== "loading") {
          const role = session?.user?.role;
          if (!role || role === UserRole.Customer) {
            fetch("/api/cart")
              .then((res) => (res.ok ? res.json() : null))
              .then((data) => {
                const serverCount = data?.calculation?.totalItemCount;
                if (typeof serverCount === "number") {
                  setCartCount(serverCount);
                  if (serverCount === 0) {
                    localStorage.removeItem("anzaloti_checkout_items");
                  }
                  return;
                }
                const storedCart = localStorage.getItem("anzaloti_checkout_items");
                if (!storedCart) {
                  setCartCount(0);
                  return;
                }
                const parsed = JSON.parse(storedCart);
                if (Array.isArray(parsed)) {
                  setCartCount(parsed.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0));
                }
              })
              .catch(() => {});
          } else {
            setCartCount(0);
            localStorage.removeItem("anzaloti_checkout_items");
          }
        }
      } catch {}

      // 2. Wishlist Count
      try {
        const storedWishlist = localStorage.getItem("anzaloti_wishlist");
        if (storedWishlist) {
          const parsed = JSON.parse(storedWishlist);
          if (Array.isArray(parsed)) {
            setWishlistCount(parsed.length);
          }
        }
      } catch {}

      // 3. Language preference
      try {
        const savedLang = localStorage.getItem("anzaloti_lang");
        if (savedLang === "so" || savedLang === "en") {
          setCurrentLang(savedLang);
        }
      } catch {}
    }

    syncBadges();

    // Fetch dynamic categories
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const apiCats = data.categories.map((c: any) => ({
            id: c.id,
            name: c.nameEn,
            nameSo: c.nameSo,
            slug: c.slug,
            Icon: getCategoryIcon(c.slug),
          }));
          setCategoryList([CATEGORIES[0], ...apiCats]);
        }
      })
      .catch(() => {});

    // Listen to custom sync events
    window.addEventListener("anzaloti-cart-updated", syncBadges);
    window.addEventListener("anzaloti-wishlist-updated", syncBadges);
    window.addEventListener("storage", syncBadges);

    function handleClickOutside(e: MouseEvent) {
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false);
      }
      if (browseRef.current && !browseRef.current.contains(e.target as Node)) {
        setBrowseCategoriesOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (currRef.current && !currRef.current.contains(e.target as Node)) {
        setCurrencyDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("anzaloti-cart-updated", syncBadges);
      window.removeEventListener("anzaloti-wishlist-updated", syncBadges);
      window.removeEventListener("storage", syncBadges);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [session?.user?.role, sessionStatus]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const query = searchQuery.trim();
    const categoryParam =
      selectedCategory !== "All Categories" ? `&category=${encodeURIComponent(selectedCategory)}` : "";
    if (query) {
      router.push(`/search?q=${encodeURIComponent(query)}${categoryParam}`);
    } else if (selectedCategory !== "All Categories") {
      const match = categoryList.find((c) => c.name === selectedCategory);
      if (match?.slug) {
        router.push(`/category/${match.slug}`);
      } else {
        router.push(`/search?category=${encodeURIComponent(selectedCategory)}`);
      }

    } else {
      router.push("/search");
    }
  }

  function isActiveRoute(route: string) {
    return route === "/" ? pathname === "/" : pathname === route || pathname.startsWith(`${route}/`);
  }

  function handleLanguageChange(lang: "en" | "so") {
    setCurrentLang(lang);
    setLangDropdownOpen(false);
    try {
      localStorage.setItem("anzaloti_lang", lang);
      document.cookie = `anzaloti_lang=${lang}; path=/; max-age=31536000`;
      window.dispatchEvent(new Event("anzaloti-lang-changed"));
    } catch {}
  }

  return (
    <header className="w-full bg-white dark:bg-black font-sans border-b border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white relative z-40 shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-colors">
      {/* 1. TOP MICRO-BAR */}
      <div className="border-b border-[#CCCBD0] dark:border-[#3D3D3D] text-[12px] text-[#6B7280] dark:text-[#9A9FA5] py-1.5 px-4 sm:px-6 bg-[#FFFFFF] dark:bg-[#1E1E1E]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Top Left Links */}
          <div className="hidden lg:flex items-center gap-4 divide-x divide-[#CCCBD0] dark:divide-[#3D3D3D] shrink-0">
            <Link href="/about" className="hover:text-[#03045E] transition whitespace-nowrap">
              {currentLang === "en" ? "About Us" : "Nagu Saabsan"}
            </Link>
            {!sessionUser && (
              <Link href="/login" className="pl-4 hover:text-[#03045E] transition whitespace-nowrap">
                {currentLang === "en" ? "My Account" : "Koontadayda"}
              </Link>
            )}
            <Link href="/wishlist" className="pl-4 hover:text-[#03045E] transition whitespace-nowrap">
              {currentLang === "en" ? "Wishlist" : "Waxyaabaha La Doortay"}
            </Link>
            <Link href="/order-tracking" className="pl-4 hover:text-[#03045E] transition whitespace-nowrap">
              {currentLang === "en" ? "Order Tracking" : "Raadinta Dalabka"}
            </Link>
          </div>

          {/* Top Center Announcement */}
          <div className="text-center flex-1 lg:flex-initial text-xs sm:text-[13px] text-[#6B7280] dark:text-[#9A9FA5] min-w-0 sm:max-lg:hidden">
            <span>
              {currentLang === "en"
                ? "100% Secure delivery with 4-digit doorstep handover OTP"
                : "100% Gaarsiin aamin ah oo wadata lambarka OTP-ga albaabka"}
            </span>
          </div>

          {/* Top Right Help & Localization */}
          <div className="hidden sm:flex items-center gap-4 divide-x divide-[#CCCBD0] dark:divide-[#3D3D3D] text-xs sm:text-[13px] shrink-0">
            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="hidden xl:inline">{currentLang === "en" ? "Need help? Call Us:" : "Caawinaad ma u baahan tahay?:"}</span>
              <span className="text-[#03045E] font-semibold">+ 1800 900</span>
            </div>

            {/* Language Selector */}
            <div className="relative pl-4" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1 cursor-pointer hover:text-[#03045E] transition font-medium"
              >
                <Globe aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                <span>{currentLang === "en" ? "English" : "Af-Soomaali"}</span>
                <ChevronDown aria-hidden="true" className="w-[16px] h-[16px]" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1">
                  <button
                    onClick={() => handleLanguageChange("en")}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] text-[#171717] dark:text-white transition"
                  >
                    <span>English</span>
                    {currentLang === "en" && <Check aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />}
                  </button>
                  <button
                    onClick={() => handleLanguageChange("so")}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] text-[#171717] dark:text-white transition"
                  >
                    <span>Af-Soomaali</span>
                    {currentLang === "so" && <Check aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />}
                  </button>
                </div>
              )}
            </div>

            {/* Currency Selector */}
            <div className="relative pl-4" ref={currRef}>
              <button
                type="button"
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="flex items-center gap-1 cursor-pointer hover:text-[#03045E] transition font-medium"
              >
                <span>{currentCurrency === "USD" ? "USD ($)" : "SOS (Sh.So.)"}</span>
                <ChevronDown aria-hidden="true" className="w-[16px] h-[16px]" />
              </button>

              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1">
                  <button
                    onClick={() => {
                      setCurrentCurrency("USD");
                      setCurrencyDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] text-[#171717] dark:text-white transition"
                  >
                    <span>USD ($)</span>
                    {currentCurrency === "USD" && <Check aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />}
                  </button>
                  <button
                    onClick={() => {
                      setCurrentCurrency("SOS");
                      setCurrencyDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] text-[#171717] dark:text-white transition"
                  >
                    <span>SOS (Sh.So.)</span>
                    {currentCurrency === "SOS" && <Check aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />}
                  </button>
                </div>
              )}
            </div>

            {/* Dark / Light Mode Switcher */}
            <div className="pl-4">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 sm:gap-5">
        {/* Brand Logo matching logo-area-full.png */}
        <AnzalotiLogo href="/" size="md" />

        {/* Center Search Bar */}
        <div className="hidden min-w-0 md:flex flex-1 max-w-[650px] mx-4">
          <form
            onSubmit={handleSearchSubmit}
            className="w-full flex items-center border-2 border-[#E1EAFF] dark:border-[#3D3D3D] rounded-lg h-[50px] bg-white dark:bg-[#1E1E1E] px-2 focus-within:border-[#03045E] transition shadow-xs"
          >
            {/* Category Dropdown Toggle */}
            <div className="relative hidden lg:block shrink-0" ref={categoryRef}>
              <button
                type="button"
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className="flex items-center gap-2 px-3 text-[14px] font-bold text-[#171717] dark:text-white cursor-pointer border-r border-[#CCCBD0] dark:border-[#3D3D3D] hover:text-[#03045E] transition"
              >
                <span className="max-w-[120px] truncate">
                  {selectedCategory === "All Categories" ? (currentLang === "so" ? "Dhammaan Qaybaha" : "All Categories") : selectedCategory}
                </span>
                <ChevronDown aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)]" />
              </button>

              {/* Category Dropdown Menu */}
              {categoryDropdownOpen && (
                <div className="absolute left-0 mt-3 w-56 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 max-h-72 overflow-y-auto">
                  {categoryList.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        setCategoryDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] transition ${
                        selectedCategory === cat.name ? "text-[#03045E] font-bold bg-[#EFF4FF]/50 dark:bg-[#03045E]/20" : "text-[#171717] dark:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <cat.Icon size={16} aria-hidden="true" className="shrink-0" />
                        {currentLang === "so" && (cat as any).nameSo ? (cat as any).nameSo : (cat.name === "All Categories" && currentLang === "so" ? "Dhammaan Qaybaha" : cat.name)}
                      </span>
                      {selectedCategory === cat.name && <Check aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={currentLang === "en" ? "Search electronics, fashion, furniture, groceries..." : "Raadi elektaroonig, dhar, alaabta guriga, raashin..."}
              className="min-w-0 flex-1 px-4 text-[14px] text-[#171717] dark:text-white placeholder-[#6B7280] dark:placeholder-[#6B7280] bg-transparent outline-none"
            />

            {/* Search Icon / Button */}
            <button
              type="submit"
              aria-label="Search"
              className="px-3 text-[#171717] dark:text-white hover:text-[#03045E] transition"
            >
              <Search aria-hidden="true" className="w-[20px] h-[20px] text-[var(--text-muted)]" />
            </button>
          </form>
        </div>

        {/* Right Action Icons (Compare, Wishlist, Cart, Log in) */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0 text-[#171717] dark:text-white">
          {/* Compare */}
          <Link
            href="/compare"
            className="hidden xl:flex items-center gap-2 hover:text-[#03045E] transition group"
          >
            <div className="relative">
              <Scale aria-hidden="true" className="w-[24px] h-[24px] text-[var(--icon-primary)] transition-colors group-hover:text-[var(--text-muted)]" />
            </div>
            <span className="text-[14px] text-[#6B7280] dark:text-[#9A9FA5] group-hover:text-[#03045E] transition">
              {currentLang === "en" ? "Compare" : "Barbardhig"}
            </span>
          </Link>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            className="hidden sm:flex items-center gap-2 hover:text-[#03045E] transition group"
          >
            <div className="relative">
              <Heart aria-hidden="true" className="w-[24px] h-[24px] text-[var(--icon-primary)] transition-colors group-hover:text-[var(--text-muted)]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-[#03045E] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-in zoom-in">
                  {wishlistCount}
                </span>
              )}
            </div>
            <span className="hidden lg:inline text-[14px] text-[#6B7280] dark:text-[#9A9FA5] group-hover:text-[#03045E] transition">
              {currentLang === "en" ? "Wishlist" : "La Doortay"}
            </span>
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label={currentLang === "en" ? "Cart" : "Gaadhiga"}
            className="flex items-center gap-2 hover:text-[#03045E] transition group"
          >
            <div className="relative">
              <ShoppingCart aria-hidden="true" className="w-[24px] h-[24px] text-[var(--icon-primary)] transition-colors group-hover:text-[var(--text-muted)]" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-[#03045E] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-in zoom-in">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden lg:inline text-[14px] text-[#6B7280] dark:text-[#9A9FA5] group-hover:text-[#03045E] transition">
              {currentLang === "en" ? "Cart" : "Gaadhiga"}
            </span>
          </Link>

          {/* One account action: Dashboard and Sign Out when signed in */}
          {sessionUser ? (
            <div className="flex items-center gap-2">
              <Link
                href={dashboardHref || "/dashboard"}
                aria-label="Dashboard"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#03045E] text-xs font-bold text-white hover:bg-[#03045E] transition"
              >
                <LayoutDashboard aria-hidden="true" className="w-[16px] h-[16px]" />
                <span className="hidden sm:inline">
                  {currentLang === "en" ? "Dashboard" : "Dashboard"}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void signOut({ callbackUrl: "/" })}
                className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#171717] dark:text-white hover:border-[#03045E] hover:text-[#03045E] transition"
              >
                {currentLang === "en" ? "Sign Out" : "Ka bax"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              aria-hidden={sessionStatus === "loading" || undefined}
              tabIndex={sessionStatus === "loading" ? -1 : undefined}
              className={`flex items-center gap-1.5 text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#03045E] transition ${sessionStatus === "loading" ? "invisible" : ""}`}
              aria-label={currentLang === "en" ? "Sign In" : "Gal"}
            >
              <UserRound size={16} aria-hidden="true" className="text-[var(--icon-primary)]" />
              <span className="hidden sm:inline">
                {currentLang === "en" ? "Sign In" : "Gal"}
              </span>
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-[#171717] dark:text-white p-1.5 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424] transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X aria-hidden="true" className="w-[24px] h-[24px] text-[var(--icon-primary)]" /> : <Menu aria-hidden="true" className="w-[24px] h-[24px]" />}
          </button>
        </div>
      </div>

      <form onSubmit={handleSearchSubmit} className="md:hidden px-4 pb-3">
        <div className="flex items-center h-11 rounded-lg border-2 border-[#E1EAFF] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] px-3">
          <Search aria-hidden="true" className="w-[18px] h-[18px] text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={currentLang === "en" ? "Search products..." : "Raadi badeecooyinka..."}
            className="min-w-0 flex-1 px-3 text-sm text-[#171717] dark:text-white placeholder-[#6B7280] dark:placeholder-[#6B7280] bg-transparent outline-none"
          />
          <button type="submit" aria-label="Search" className="text-xs font-bold text-[#03045E] dark:text-[#E1EAFF]">
            {currentLang === "en" ? "Search" : "Raadi"}
          </button>
        </div>
      </form>

      {/* 3. NAVIGATION BAR (Desktop) */}
      <div className="border-t border-[#CCCBD0] dark:border-[#3D3D3D] hidden lg:block">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Browse All Categories Button */}
            <div className="relative" ref={browseRef}>
              <button
                type="button"
                onClick={() => setBrowseCategoriesOpen(!browseCategoriesOpen)}
                className="bg-[#03045E] hover:bg-[#020344] transition text-white px-5 py-3 rounded-[6px] font-bold text-[15px] flex items-center gap-2.5 shadow-sm"
              >
                <LayoutGrid aria-hidden="true" className="w-[16px] h-[16px]" />
                <span>{currentLang === "en" ? "Browse All Categories" : "Qaybaha Badeecadaha"}</span>
                <ChevronDown aria-hidden="true" className={`w-[16px] h-[16px] ml-1 transition-transform ${browseCategoriesOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Browse Categories Dropdown Mega-Menu */}
              {browseCategoriesOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl shadow-2xl py-3 z-50 animate-in fade-in slide-in-from-top-2 divide-y divide-[#F4F5F7] dark:divide-[#3D3D3D]">
                  <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9A9FA5]">
                    {currentLang === "en" ? "Top Categories" : "Qaybaha Ugu Caansan"}
                  </div>
                  <div className="py-2 max-h-80 overflow-y-auto">
                    {categoryList.filter((c) => c.slug).map((c) => (
                      <Link
                        key={c.id}
                        href={`/category/${c.slug}`}
                        onClick={() => setBrowseCategoriesOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-[#171717] dark:text-white hover:text-[#03045E] hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] transition"
                      >
                        <span className="flex items-center gap-3">
                          <c.Icon size={16} aria-hidden="true" className="shrink-0" />
                          <span>{currentLang === "so" && (c as any).nameSo ? (c as any).nameSo : c.name}</span>
                        </span>
                        <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">
                          {currentLang === "en" ? "Browse" : "Baadh"}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="p-3 bg-[#F4F5F7] dark:bg-[#1E1E1E] rounded-b-2xl">
                    <Link
                      href="/search"
                      onClick={() => setBrowseCategoriesOpen(false)}
                      className="block text-center text-xs font-bold text-[#03045E] hover:underline"
                    >
                      {currentLang === "en" ? "View all categories" : "Eeg dhammaan qaybaha"} <ArrowRight size={16} aria-hidden="true" className="inline-block align-text-bottom" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Nav Links */}
            <nav className="flex items-center gap-5 text-[13px] font-bold text-[#171717] dark:text-white">
              <Link href="/" className={`px-3 py-1 rounded-lg transition ${isActiveRoute("/") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                <span>{currentLang === "en" ? "Home" : "Hoyga"}</span>
              </Link>
              <Link href="/categories" className={`px-3 py-1 rounded-lg transition ${isActiveRoute("/categories") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                <span>{currentLang === "en" ? "Categories" : "Qaybaha"}</span>
              </Link>
              <Link href="/shops" className={`px-3 py-1 rounded-lg transition ${isActiveRoute("/shops") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                <span>{currentLang === "en" ? "Shops" : "Dukaamada"}</span>
              </Link>
              <Link href="/vendors" className={`px-3 py-1 rounded-lg transition ${isActiveRoute("/vendors") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                <span>{currentLang === "en" ? "Vendors" : "Ganacsatada"}</span>
              </Link>
              <Link href="/deals" className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${isActiveRoute("/deals") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                <Tag aria-hidden="true" className="w-[16px] h-[16px] text-[#FE974A]" />
                <span>{currentLang === "en" ? "Deals" : "Qiimo Dhimis"}</span>
              </Link>
              <Link href="/order-tracking" className={`px-3 py-1 rounded-lg transition ${isActiveRoute("/order-tracking") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                {currentLang === "en" ? "Tracking" : "Raadinta"}
              </Link>
              <Link href="/contact" className={`px-3 py-1 rounded-lg transition ${isActiveRoute("/contact") ? "bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF]" : "hover:text-[#03045E]"}`}>
                {currentLang === "en" ? "Contact" : "Xiriir"}
              </Link>
            </nav>
          </div>

          {/* Right Support Hotline */}
          <div className="flex items-center gap-3 py-3">
            <Headset aria-hidden="true" className="w-[32px] h-[32px] text-[var(--text-primary)]" />
            <div className="flex flex-col">
              <span className="text-[#03045E] font-black text-xl leading-none">1900 - 888</span>
              <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] tracking-wider uppercase font-medium">
                {currentLang === "en" ? "24/7 Support Center" : "Xarunta Taageerada 24/7"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#171717]/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-full max-w-xs bg-white dark:bg-black h-full shadow-2xl flex flex-col z-50 p-6 overflow-y-auto animate-in slide-in-from-left duration-200 text-[#171717] dark:text-white">
            {/* Top header with close button */}
            <div className="flex items-center justify-between pb-4 border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
              <div onClick={() => setMobileMenuOpen(false)}>
                <AnzalotiLogo href="/" size="sm" />
              </div>
              <button aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#03045E] rounded-lg"
              >
                <X aria-hidden="true" className="w-[20px] h-[20px]" />
              </button>
            </div>

            {sessionUser && (
              <button type="button" className="mt-3 text-xs font-semibold text-[var(--text-muted)]" onClick={() => void signOut({ callbackUrl: "/" })}>
                {currentLang === "en" ? "Sign Out" : "Ka bax"}
              </button>
            )}

            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="mt-4 flex items-center border border-[#E1EAFF] dark:border-[#3D3D3D] rounded-lg p-2 bg-[#F4F5F7] dark:bg-[#1E1E1E]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={currentLang === "en" ? "Search products..." : "Raadi..."}
                className="flex-1 bg-transparent text-sm text-[#171717] dark:text-white placeholder-[#6B7280] dark:placeholder-[#6B7280] outline-none px-2"
              />
              <button aria-label="Search" type="submit" className="p-1.5 text-[#03045E]">
                <Search aria-hidden="true" className="w-[16px] h-[16px]" />
              </button>
            </form>

            {/* Mobile Nav Links */}
            <div className="flex flex-col gap-2 mt-6 font-bold text-sm text-[#171717] dark:text-white">
              <Link
                href="/deals"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424] text-[#03045E]"
              >
                <Tag aria-hidden="true" className="w-[16px] h-[16px]" />
                <span>{currentLang === "en" ? "Deals & Offers" : "Qiimo Dhimis"}</span>
              </Link>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                {currentLang === "en" ? "Home" : "Hoyga"}
              </Link>
              <Link
                href="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                {currentLang === "en" ? "Shop All Products" : "Badeecooyinka"}
              </Link>
              <Link
                href="/vendors"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                {currentLang === "en" ? "Verified Vendors" : "Ganacsatada"}
              </Link>
              <Link
                href="/order-tracking"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                <Package aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)]" />
                <span>{currentLang === "en" ? "Order Tracking" : "Raadinta Dalabka"}</span>
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                <span className="flex items-center gap-2">
                  <Heart aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)]" />
                  <span>{currentLang === "en" ? "Wishlist" : "Waxyaabaha La Doortay"}</span>
                </span>
                {wishlistCount > 0 && (
                  <span className="bg-[#03045E] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                <span className="flex items-center gap-2">
                  <ShoppingCart aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)]" />
                  <span>{currentLang === "en" ? "Shopping Cart" : "Gaadhiga"}</span>
                </span>
                {cartCount > 0 && (
                  <span className="bg-[#03045E] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                {currentLang === "en" ? "About Us" : "Nagu Saabsan"}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#EFF4FF] dark:hover:bg-[#242424]"
              >
                {currentLang === "en" ? "Contact Support" : "Xiriir"}
              </Link>
            </div>

            {/* Mobile Category List */}
            <div className="mt-6 pt-4 border-t border-[#CCCBD0] dark:border-[#3D3D3D]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9A9FA5] block mb-2">
                {currentLang === "en" ? "Categories" : "Qaybaha"}
              </span>
              <div className="grid grid-cols-1 gap-1 text-xs font-medium text-[#171717] dark:text-white max-h-48 overflow-y-auto">
                {categoryList.filter((c) => c.slug).map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-1.5 px-2 hover:text-[#03045E] transition"
                  >
                    <c.Icon size={16} aria-hidden="true" className="shrink-0" />
                    <span>{currentLang === "so" && (c as any).nameSo ? (c as any).nameSo : c.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Language & Account Footer */}
            <div className="mt-auto pt-6 border-t border-[#CCCBD0] dark:border-[#3D3D3D] space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B7280] dark:text-[#9A9FA5]">{currentLang === "en" ? "Theme" : "Muuqaalka"}:</span>
                <ThemeToggle showLabel />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B7280] dark:text-[#9A9FA5]">{currentLang === "en" ? "Language" : "Luuqadda"}:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLanguageChange("en")}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      currentLang === "en" ? "bg-[#03045E] text-white" : "bg-[#F4F5F7] dark:bg-[#242424] text-[#171717] dark:text-white"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => handleLanguageChange("so")}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      currentLang === "so" ? "bg-[#03045E] text-white" : "bg-[#F4F5F7] dark:bg-[#242424] text-[#171717] dark:text-white"
                    }`}
                  >
                    SO
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                {sessionUser ? (
                  <Link
                    href={dashboardHref || "/dashboard"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 bg-[#03045E] text-white font-bold rounded-lg text-sm shadow-sm flex items-center justify-center gap-2"
                  >
                    <LayoutDashboard aria-hidden="true" className="w-[16px] h-[16px]" />
                    <span>{currentLang === "en" ? "Go to Dashboard" : "Tag Dashboard-ka"}</span>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 bg-[#03045E] text-white font-bold rounded-lg text-sm shadow-sm"
                  >
                    {currentLang === "en" ? "Sign In / Register" : "Gal / Is-diiwaangeli"}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
