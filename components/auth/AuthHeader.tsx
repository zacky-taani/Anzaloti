"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronDown,
  Repeat,
  Heart,
  ShoppingCart,
  User,
  LayoutGrid,
  Flame,
  Headphones,
  Menu,
  X,
  Check,
  Globe,
  DollarSign,
  Package,
} from "lucide-react";

const CATEGORIES = [
  { id: "all", name: "All Categories", slug: "" },
  { id: "fruits", name: "Fresh Fruits", slug: "fruits", icon: "🍎" },
  { id: "vegetables", name: "Vegetables", slug: "vegetables", icon: "🥦" },
  { id: "dairy", name: "Camel Milk & Dairy", slug: "dairy", icon: "🥛" },
  { id: "meat", name: "Meat & Poultry", slug: "meat", icon: "🥩" },
  { id: "bakery", name: "Cake & Milk", slug: "cake-milk", icon: "🍰" },
  { id: "coffee-tea", name: "Coffee & Tea", slug: "coffee-tea", icon: "☕" },
  { id: "snacks", name: "Snacks", slug: "snack", icon: "🍿" },
];

export default function AuthHeader() {
  const router = useRouter();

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
  const [currentLang, setCurrentLang] = useState<"en" | "so">("en");
  const [currentCurrency, setCurrentCurrency] = useState("USD");

  // Dynamic Badges
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // References for outside click dismissal
  const categoryRef = useRef<HTMLDivElement>(null);
  const browseRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const currRef = useRef<HTMLDivElement>(null);

  // Load language, currency, cart, and wishlist counts
  useEffect(() => {
    function syncBadges() {
      // 1. Cart Count from localStorage
      try {
        const storedCart = localStorage.getItem("anzaloti_checkout_items");
        if (storedCart) {
          const parsed = JSON.parse(storedCart);
          if (Array.isArray(parsed)) {
            const total = parsed.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
            setCartCount(total);
          }
        } else {
          // Fallback to fetch from server
          fetch("/api/cart")
            .then((res) => res.json())
            .then((data) => {
              if (data?.calculation?.totalItemCount !== undefined) {
                setCartCount(data.calculation.totalItemCount);
              }
            })
            .catch(() => {});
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
            icon: "📦",
          }));
          setCategoryList([{ id: "all", name: "All Categories", slug: "" }, ...apiCats]);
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
  }, []);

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
    <header className="w-full bg-white font-sans border-b border-[#ECECEC] text-[#253D4E] sticky top-0 z-40 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
      {/* 1. TOP MICRO-BAR */}
      <div className="border-b border-[#ECECEC] text-[13px] text-[#7E7E7E] py-2 px-4 sm:px-8 bg-[#FAFAFA]">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          {/* Top Left Links */}
          <div className="hidden lg:flex items-center gap-4 divide-x divide-[#ECECEC]">
            <Link href="/about" className="hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "About Us" : "Nagu Saabsan"}
            </Link>
            <Link href="/login" className="pl-4 hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "My Account" : "Koontadayda"}
            </Link>
            <Link href="/wishlist" className="pl-4 hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "Wishlist" : "Waxyaabaha La Doortay"}
            </Link>
            <Link href="/order-tracking" className="pl-4 hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "Order Tracking" : "Raadinta Dalabka"}
            </Link>
          </div>

          {/* Top Center Announcement */}
          <div className="text-center flex-1 lg:flex-initial text-xs sm:text-[13px] text-[#7E7E7E]">
            <span>
              {currentLang === "en"
                ? "100% Secure delivery with 4-digit doorstep handover OTP"
                : "100% Gaarsiin aamin ah oo wadata lambarka OTP-ga albaabka"}
            </span>
          </div>

          {/* Top Right Help & Localization */}
          <div className="hidden sm:flex items-center gap-4 divide-x divide-[#ECECEC] text-xs sm:text-[13px]">
            <div className="flex items-center gap-1">
              <span>{currentLang === "en" ? "Need help? Call Us:" : "Caawinaad ma u baahan tahay?:"}</span>
              <span className="text-[#3BB77E] font-semibold">+ 1800 900</span>
            </div>

            {/* Language Selector */}
            <div className="relative pl-4" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1 cursor-pointer hover:text-[#3BB77E] transition font-medium"
              >
                <Globe className="w-3.5 h-3.5 text-[#3BB77E]" />
                <span>{currentLang === "en" ? "English" : "Af-Soomaali"}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white border border-[#ECECEC] rounded-xl shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1">
                  <button
                    onClick={() => handleLanguageChange("en")}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2FCE4] text-[#253D4E] transition"
                  >
                    <span>English</span>
                    {currentLang === "en" && <Check className="w-3.5 h-3.5 text-[#3BB77E]" />}
                  </button>
                  <button
                    onClick={() => handleLanguageChange("so")}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2FCE4] text-[#253D4E] transition"
                  >
                    <span>Af-Soomaali</span>
                    {currentLang === "so" && <Check className="w-3.5 h-3.5 text-[#3BB77E]" />}
                  </button>
                </div>
              )}
            </div>

            {/* Currency Selector */}
            <div className="relative pl-4" ref={currRef}>
              <button
                type="button"
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="flex items-center gap-1 cursor-pointer hover:text-[#3BB77E] transition font-medium"
              >
                <span>{currentCurrency === "USD" ? "USD ($)" : "SOS (Sh.So.)"}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white border border-[#ECECEC] rounded-xl shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1">
                  <button
                    onClick={() => {
                      setCurrentCurrency("USD");
                      setCurrencyDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2FCE4] text-[#253D4E] transition"
                  >
                    <span>USD ($)</span>
                    {currentCurrency === "USD" && <Check className="w-3.5 h-3.5 text-[#3BB77E]" />}
                  </button>
                  <button
                    onClick={() => {
                      setCurrentCurrency("SOS");
                      setCurrencyDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2FCE4] text-[#253D4E] transition"
                  >
                    <span>SOS (Sh.So.)</span>
                    {currentCurrency === "SOS" && <Check className="w-3.5 h-3.5 text-[#3BB77E]" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4 sm:gap-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-tr from-[#34BF87] via-[#3BB77E] to-[#2ecc71] flex items-center justify-center text-white shadow-sm">
            <span className="font-black text-2xl tracking-tighter">A</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#253D4E] tracking-tight">Anzaloti</span>
              <span className="w-2 h-2 rounded-full bg-[#3BB77E] mt-2"></span>
            </div>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] font-bold text-[#7E7E7E] uppercase -mt-1">
              MART & GROCERY
            </span>
          </div>
        </Link>

        {/* Center Search Bar */}
        <div className="hidden md:flex flex-1 max-w-[650px] mx-4">
          <form
            onSubmit={handleSearchSubmit}
            className="w-full flex items-center border-2 border-[#BCE3C9] rounded-lg h-[50px] bg-white px-2 focus-within:border-[#3BB77E] transition shadow-xs"
          >
            {/* Category Dropdown Toggle */}
            <div className="relative shrink-0" ref={categoryRef}>
              <button
                type="button"
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className="flex items-center gap-2 px-3 text-[14px] font-bold text-[#253D4E] cursor-pointer border-r border-[#ECECEC] hover:text-[#3BB77E] transition"
              >
                <span className="max-w-[120px] truncate">{selectedCategory}</span>
                <ChevronDown className="w-4 h-4 text-[#7E7E7E]" />
              </button>

              {/* Category Dropdown Menu */}
              {categoryDropdownOpen && (
                <div className="absolute left-0 mt-3 w-56 bg-white border border-[#ECECEC] rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 max-h-72 overflow-y-auto">
                  {categoryList.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        setCategoryDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-[#F2FCE4] transition ${
                        selectedCategory === cat.name ? "text-[#3BB77E] font-bold bg-[#F2FCE4]/50" : "text-[#253D4E]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {cat.icon && <span>{cat.icon}</span>}
                        {cat.name}
                      </span>
                      {selectedCategory === cat.name && <Check className="w-4 h-4 text-[#3BB77E]" />}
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
              placeholder={currentLang === "en" ? "I'm looking for fresh groceries, camel milk..." : "Raadi khudaarta, caanaha geela..."}
              className="flex-1 px-4 text-[14px] text-[#253D4E] placeholder-[#838383] bg-transparent outline-none"
            />

            {/* Search Icon / Button */}
            <button
              type="submit"
              aria-label="Search"
              className="px-3 text-[#253D4E] hover:text-[#3BB77E] transition"
            >
              <Search className="w-5 h-5 text-[#7E7E7E]" />
            </button>
          </form>
        </div>

        {/* Right Action Icons (Compare, Wishlist, Cart, Log in) */}
        <div className="flex items-center gap-4 sm:gap-7 shrink-0 text-[#253D4E]">
          {/* Compare */}
          <Link
            href="/compare"
            className="hidden xl:flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <div className="relative">
              <Repeat className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
            </div>
            <span className="text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "Compare" : "Barbardhig"}
            </span>
          </Link>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            className="hidden sm:flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <div className="relative">
              <Heart className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-[#3BB77E] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-in zoom-in">
                  {wishlistCount}
                </span>
              )}
            </div>
            <span className="text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "Wishlist" : "La Doortay"}
            </span>
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            className="flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <div className="relative">
              <ShoppingCart className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-[#3BB77E] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-in zoom-in">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition">
              {currentLang === "en" ? "Cart" : "Gaadhiga"}
            </span>
          </Link>

          {/* Log in */}
          <Link
            href="/login"
            className="flex items-center gap-2 hover:text-[#3BB77E] transition group"
          >
            <User className="w-6 h-6 text-[#253D4E] group-hover:text-[#3BB77E] transition" />
            <span className="text-[14px] text-[#7E7E7E] group-hover:text-[#3BB77E] transition hidden sm:inline">
              {currentLang === "en" ? "Log in" : "Gal"}
            </span>
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-[#253D4E] p-1.5 rounded-lg hover:bg-[#F2FCE4] transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-[#3BB77E]" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* 3. NAVIGATION BAR (Desktop) */}
      <div className="border-t border-[#ECECEC] hidden lg:block">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Browse All Categories Button */}
            <div className="relative" ref={browseRef}>
              <button
                type="button"
                onClick={() => setBrowseCategoriesOpen(!browseCategoriesOpen)}
                className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-5 py-3 rounded-[6px] font-bold text-[15px] flex items-center gap-2.5 shadow-sm"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{currentLang === "en" ? "Browse All Categories" : "Qaybaha Badeecadaha"}</span>
                <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${browseCategoriesOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Browse Categories Dropdown Mega-Menu */}
              {browseCategoriesOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white border border-[#ECECEC] rounded-2xl shadow-2xl py-3 z-50 animate-in fade-in slide-in-from-top-2 divide-y divide-[#F4F5F7]">
                  <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#7E7E7E]">
                    {currentLang === "en" ? "Top Categories" : "Qaybaha Ugu Caansan"}
                  </div>
                  <div className="py-2 max-h-80 overflow-y-auto">
                    {categoryList.filter((c) => c.slug).map((c) => (
                      <Link
                        key={c.id}
                        href={`/category/${c.slug}`}
                        onClick={() => setBrowseCategoriesOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-[#253D4E] hover:text-[#3BB77E] hover:bg-[#F2FCE4] transition"
                      >
                        <span className="flex items-center gap-3">
                          <span className="text-base">{c.icon}</span>
                          <span>{c.name}</span>
                        </span>
                        <span className="text-xs text-[#7E7E7E]">Browse</span>
                      </Link>
                    ))}
                  </div>
                  <div className="p-3 bg-[#F9FAF8] rounded-b-2xl">
                    <Link
                      href="/search"
                      onClick={() => setBrowseCategoriesOpen(false)}
                      className="block text-center text-xs font-bold text-[#3BB77E] hover:underline"
                    >
                      {currentLang === "en" ? "View all categories →" : "Eeg dhammaan qaybaha →"}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Nav Links */}
            <nav className="flex items-center gap-7 text-[15px] font-bold text-[#253D4E]">
              <Link href="/deals" className="flex items-center gap-1.5 text-[#253D4E] hover:text-[#3BB77E] transition">
                <Flame className="w-4 h-4 text-[#3BB77E]" />
                <span>{currentLang === "en" ? "Deals" : "Qiimo Dhimis"}</span>
              </Link>
              <Link href="/" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>{currentLang === "en" ? "Home" : "Hoyga"}</span>
              </Link>
              <Link href="/about" className="hover:text-[#3BB77E] transition">
                {currentLang === "en" ? "About" : "Nagu Saabsan"}
              </Link>
              <Link href="/search" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>{currentLang === "en" ? "Shop" : "Dukaanka"}</span>
              </Link>
              <Link href="/vendors" className="flex items-center gap-1 hover:text-[#3BB77E] transition">
                <span>{currentLang === "en" ? "Vendors" : "Ganacsatada"}</span>
              </Link>
              <Link href="/order-tracking" className="hover:text-[#3BB77E] transition">
                {currentLang === "en" ? "Tracking" : "Raadinta"}
              </Link>
              <Link href="/contact" className="hover:text-[#3BB77E] transition">
                {currentLang === "en" ? "Contact" : "Xiriir"}
              </Link>
            </nav>
          </div>

          {/* Right Support Hotline */}
          <div className="flex items-center gap-3 py-3">
            <Headphones className="w-8 h-8 text-[#253D4E]" />
            <div className="flex flex-col">
              <span className="text-[#3BB77E] font-black text-xl leading-none">1900 - 888</span>
              <span className="text-[11px] text-[#7E7E7E] tracking-wider uppercase font-medium">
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
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-full max-w-xs bg-white h-full shadow-2xl flex flex-col z-50 p-6 overflow-y-auto animate-in slide-in-from-left duration-200">
            {/* Top header with close button */}
            <div className="flex items-center justify-between pb-4 border-b border-[#ECECEC]">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#34BF87] to-[#3BB77E] flex items-center justify-center text-white font-black text-lg">
                  A
                </div>
                <span className="font-extrabold text-xl text-[#253D4E]">Anzaloti</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#7E7E7E] hover:text-[#3BB77E] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="mt-4 flex items-center border border-[#BCE3C9] rounded-lg p-2 bg-[#F9FAF8]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={currentLang === "en" ? "Search products..." : "Raadi..."}
                className="flex-1 bg-transparent text-sm text-[#253D4E] outline-none px-2"
              />
              <button type="submit" className="p-1.5 text-[#3BB77E]">
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Mobile Nav Links */}
            <div className="flex flex-col gap-2 mt-6 font-bold text-sm text-[#253D4E]">
              <Link
                href="/deals"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-[#F2FCE4] text-[#3BB77E]"
              >
                <Flame className="w-4 h-4" />
                <span>{currentLang === "en" ? "Deals & Offers" : "Qiimo Dhimis"}</span>
              </Link>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                {currentLang === "en" ? "Home" : "Hoyga"}
              </Link>
              <Link
                href="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                {currentLang === "en" ? "Shop All Products" : "Badeecooyinka"}
              </Link>
              <Link
                href="/vendors"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                {currentLang === "en" ? "Verified Vendors" : "Ganacsatada"}
              </Link>
              <Link
                href="/order-tracking"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                <Package className="w-4 h-4 text-[#7E7E7E]" />
                <span>{currentLang === "en" ? "Order Tracking" : "Raadinta Dalabka"}</span>
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                <span className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#7E7E7E]" />
                  <span>{currentLang === "en" ? "Wishlist" : "Waxyaabaha La Doortay"}</span>
                </span>
                {wishlistCount > 0 && (
                  <span className="bg-[#3BB77E] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                <span className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-[#7E7E7E]" />
                  <span>{currentLang === "en" ? "Shopping Cart" : "Gaadhiga"}</span>
                </span>
                {cartCount > 0 && (
                  <span className="bg-[#3BB77E] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                {currentLang === "en" ? "About Us" : "Nagu Saabsan"}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-[#F2FCE4]"
              >
                {currentLang === "en" ? "Contact Support" : "Xiriir"}
              </Link>
            </div>

            {/* Mobile Category List */}
            <div className="mt-6 pt-4 border-t border-[#ECECEC]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7E7E7E] block mb-2">
                {currentLang === "en" ? "Categories" : "Qaybaha"}
              </span>
              <div className="grid grid-cols-1 gap-1 text-xs font-medium text-[#253D4E] max-h-48 overflow-y-auto">
                {categoryList.filter((c) => c.slug).map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-1.5 px-2 hover:text-[#3BB77E] transition"
                  >
                    <span>{c.icon}</span>
                    <span>{c.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Language & Account Footer */}
            <div className="mt-auto pt-6 border-t border-[#ECECEC] space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#7E7E7E]">{currentLang === "en" ? "Language" : "Luuqadda"}:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLanguageChange("en")}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      currentLang === "en" ? "bg-[#3BB77E] text-white" : "bg-[#F4F5F7] text-[#253D4E]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => handleLanguageChange("so")}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      currentLang === "so" ? "bg-[#3BB77E] text-white" : "bg-[#F4F5F7] text-[#253D4E]"
                    }`}
                  >
                    SO
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 bg-[#3BB77E] text-white font-bold rounded-lg text-sm shadow-sm"
                >
                  {currentLang === "en" ? "Sign In / Register" : "Gal / Is-diiwaangeli"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

