"use client";

import { create } from "zustand";
import { useEffect, useState } from "react";

export type Language = "en" | "so";

interface LanguageState {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  lang: "en",
  setLang: (newLang: Language) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("anzaloti_lang", newLang);
        document.cookie = `anzaloti_lang=${newLang}; path=/; max-age=31536000`;
        window.dispatchEvent(new Event("anzaloti-lang-changed"));
      } catch {}
    }
    set({ lang: newLang });
  },
}));

// Initialize store from localStorage on client-side
if (typeof window !== "undefined") {
  try {
    const saved = localStorage.getItem("anzaloti_lang");
    if (saved === "so" || saved === "en") {
      useLanguageStore.setState({ lang: saved });
    }
  } catch {}

  window.addEventListener("anzaloti-lang-changed", () => {
    try {
      const saved = localStorage.getItem("anzaloti_lang");
      if ((saved === "so" || saved === "en") && saved !== useLanguageStore.getState().lang) {
        useLanguageStore.setState({ lang: saved });
      }
    } catch {}
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "anzaloti_lang" && (e.newValue === "so" || e.newValue === "en")) {
      useLanguageStore.setState({ lang: e.newValue });
    }
  });
}

export const translations = {
  en: {
    // Top Micro-bar & Header
    topAnnouncement: "100% Secure delivery with 4-digit doorstep handover OTP",
    needHelp: "Need help? Call Us:",
    aboutUs: "About Us",
    myAccount: "My Account",
    wishlist: "Wishlist",
    orderTracking: "Order Tracking",
    cart: "Cart",
    shoppingCart: "Shopping Cart",
    compare: "Compare",
    signIn: "Sign In",
    signOut: "Sign Out",
    register: "Register",
    searchPlaceholder: "I'm looking for fresh groceries, camel milk, electronics...",
    searchButton: "Search",
    browseCategories: "Browse All Categories",
    topCategories: "Top Categories",
    viewAllCategories: "View all categories →",
    home: "Home",
    categories: "Categories",
    shops: "Shops",
    vendors: "Vendors",
    deals: "Deals",
    dealsAndOffers: "Deals & Offers",
    tracking: "Tracking",
    dashboard: "Dashboard",
    contact: "Contact",
    contactSupport: "Contact Support",
    supportCenter247: "24/7 Support Center",
    theme: "Theme",
    language: "Language",
    signInRegister: "Sign In / Register",
    shopMarketplace: "Shop Marketplace",
    becomeMerchant: "Become a Merchant",
    becomeCourier: "Become a Courier",
    allCategories: "All Categories",

    // Hero Section
    heroBadge: "Somalia's #1 Multi-Vendor Commerce & Logistics Network",
    heroTitleLine1: "Duni aad wax walba",
    heroTitleLine2: "ka heli karto,",
    heroTitleLine3: "oo gacantaada ku jirta.",
    heroSubtitle: "A world of everything, right in your hands. Shop authentic Somali fresh farm produce, groceries, electronics, and daily essentials with rapid doorstep delivery by Anzaloti-Delivery.",
    trackDelivery: "Track Delivery",
    sameDayDispatch: "Same-Day Doorstep Dispatch",
    escrowProtection: "100% Escrow Protection",
    mobileMoneyAccepted: "EVC Plus • ZAAD • SAHAL",
    whyShopTitle: "Why Shop on Anzaloti",
    whyShopSubtitle: "Guaranteed Somali Commerce & Rapid Doorstep Logistics",
    fleetTitle: "Anzaloti-Delivery Fleet",
    fleetDesc: "Live GPS tracking across motorbikes, cars & bajaj with 4-digit doorstep security OTP handover.",
    escrowTitle: "100% Escrow Protection",
    escrowDesc: "Pay via EVC Plus, ZAAD, or SAHAL. Merchant receives funds only after your in-person inspection.",
    verifiedTitle: "Verified Somali Merchants",
    verifiedDesc: "Direct from certified Mogadishu & Hargeisa retailers, farmer cooperatives, and brand stores.",
    avgDeliveryTime: "2 Hours Avg. Delivery",
    verifiedStoresCount: "500+ Verified Stores",
    customerTrustRate: "4.9★ Customer Trust",

    // Category Showcase
    shopByCategoryHeading: "Shop By Category",
    shopByCategorySubtitle: "Explore top multi-vendor categories curated for Somali households and businesses",
    viewAll: "View All",
    itemsCount: "items",

    // Wholesale Banner
    wholesaleHeading: "Wholesale Pricing",
    wholesaleHeadingHighlight: "Made Simple",
    wholesaleSubtitle: "Unlock better volume pricing, simplified sourcing, and freight solutions for retail shops and commercial buyers.",
    bulkSavingsTitle: "Bulk Savings",
    bulkSavingsSubtitle: "Better Prices",
    bulkSavingsDesc: "Tiered volume discounts directly from verified Somali suppliers.",
    flexibleMoqTitle: "Flexible MOQ",
    flexibleMoqSubtitle: "Order Your Way",
    flexibleMoqDesc: "From small merchant trial cartons to full sack & container orders.",
    fleetFulfillmentTitle: "Fleet Fulfillment",
    fleetFulfillmentSubtitle: "Dedicated Logistics",
    fleetFulfillmentDesc: "Anzaloti-Delivery dedicated trucks & vans for guaranteed freight dispatch.",
    startSourcing: "Start Sourcing",

    // Featured Wholesale Products
    featuredWholesaleHeading: "Featured Wholesale Products",
    featuredWholesaleSubtitle: "Verified suppliers, tiered bulk pricing, and doorstep freight delivery across Somalia",
    viewAllWholesale: "View All Products",
    addToCart: "Add to cart",
    addedToCart: "Added to Cart!",
    minOrderQty: "Min Order: 5 Units",

    // Footer
    footerSloganHeading: "Duni aad wax walba ka heli karto,",
    footerSloganSub: "oo gacantaada ku jirta.",
    footerSloganDesc: "A world of everything, right in your hands. Connect with verified Somali retailers, enjoy doorstep delivery with Anzaloti-Delivery, and pay effortlessly via EVC Plus & ZAAD.",
    newsletterPlaceholder: "Enter your email for exclusive deals...",
    subscribe: "Subscribe",
    bestPrices: "Best Prices & Offers",
    bestPricesDesc: "Orders $50 or more",
    freeDelivery: "Free Doorstep Delivery",
    freeDeliveryDesc: "Across Mogadishu & Hargeisa",
    greatDailyDeal: "Great Daily Deal",
    greatDailyDealDesc: "When you sign up",
    wideAssortment: "Wide Assortment",
    wideAssortmentDesc: "Mega discounts daily",
    company: "Company",
    corporate: "Corporate",
    popularCategories: "Popular Categories",
    merchantServices: "Merchant & Delivery",
    addressMogadishu: "KM4 Commerce Center, Mogadishu, Somalia",
    workingHours: "07:00 - 22:00, Sat - Thu (Friday: 14:00 - 22:00)",
    rightsReserved: "© 2026 Anzaloti Inc. All rights reserved. Somali Commerce & Logistics Network.",
    termsOfService: "Terms of Service",
    privacyPolicy: "Privacy Policy",
    deliveryPolicy: "Delivery & Escrow Policy",

    // Common UI terms
    loading: "Loading...",
    pleaseWait: "Please wait...",
    save: "Save",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    back: "Back",
    submit: "Submit",
    status: "Status",
    actions: "Actions",
    filter: "Filter",
    all: "All",
    price: "Price",
    quantity: "Quantity",
    total: "Total",
    subtotal: "Subtotal",
    deliveryFee: "Delivery Fee",
    orderId: "Order ID",
    customer: "Customer",
    phone: "Phone",
    date: "Date",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    noItemsFound: "No items found",
  },
  so: {
    // Top Micro-bar & Header
    topAnnouncement: "100% Gaarsiin aamin ah oo wadata lambarka OTP-ga albaabka",
    needHelp: "Caawinaad ma u baahan tahay? Nala soo xiriir:",
    aboutUs: "Nagu Saabsan",
    myAccount: "Koontadayda",
    wishlist: "Waxyaabaha La Doortay",
    orderTracking: "Raadinta Dalabka",
    cart: "Gaadhiga",
    shoppingCart: "Gaadhiga Wax-iibsiga",
    compare: "Barbardhig",
    signIn: "Gal",
    signOut: "Ka Bax",
    register: "Is-diiwaangeli",
    searchPlaceholder: "Raadi khudaar cusub, caano geel, elektaroonig...",
    searchButton: "Raadi",
    browseCategories: "Qaybaha Badeecadaha",
    topCategories: "Qaybaha Ugu Caansan",
    viewAllCategories: "Eeg dhammaan qaybaha →",
    home: "Hoyga",
    categories: "Qaybaha",
    shops: "Dukaamada",
    vendors: "Ganacsatada",
    deals: "Qiimo Dhimis",
    dealsAndOffers: "Qiimo Dhimis & Fursado",
    tracking: "Raadinta",
    dashboard: "Warbixinta",
    contact: "Xiriir",
    contactSupport: "Xiriirka Macaamiisha",
    supportCenter247: "Xarunta Taageerada 24/7",
    theme: "Muuqaalka",
    language: "Luuqadda",
    signInRegister: "Gal / Is-diiwaangeli",
    shopMarketplace: "Adeegso Suuqa",
    becomeMerchant: "Noqo Ganacsade",
    becomeCourier: "Noqo Gaarsiiye",
    allCategories: "Dhammaan Qaybaha",

    // Hero Section
    heroBadge: "Shabakadda #1 ee Ganacsiga & Gaarsiinta Soomaaliya",
    heroTitleLine1: "Duni aad wax walba",
    heroTitleLine2: "ka heli karto,",
    heroTitleLine3: "oo gacantaada ku jirta.",
    heroSubtitle: "Dunida oo dhan, gacantaada ku jirta. Ka iibso khudaarta beeraha Soomaaliyeed, raashin cusub, elektaroonig iyo waxyaabaha maalinlaha ah adoo ku helaya gaarsiin degdeg ah oo Anzaloti-Delivery ah.",
    trackDelivery: "Raac Gaarsiinta",
    sameDayDispatch: "Gaarsiin Maalinta Gudaheeda ah",
    escrowProtection: "100% Lacag Bixin Aamin ah (Escrow)",
    mobileMoneyAccepted: "EVC Plus • ZAAD • SAHAL",
    whyShopTitle: "Maxaad U Dooranaysaa Anzaloti",
    whyShopSubtitle: "Ganacsi La Hubo & Gaarsiin Degdeg ah oo Albaabkaaga Timaada",
    fleetTitle: "Gaadiidka Anzaloti-Delivery",
    fleetDesc: "Raacitaanka tooska ah ee mootooyinka, baabuurta iyo bajaajta oo wata lambarka sirta ah ee OTP albaabka.",
    escrowTitle: "100% Ilaalinta Lacagta",
    escrowDesc: "Ku bixi EVC Plus, ZAAD, ama SAHAL. Ganacsaduhu wuxuu lacagta helayaa markaad badeecadaada gacanta ku hubiso.",
    verifiedTitle: "Ganacsato Soomaaliyeed oo La Hubiyay",
    verifiedDesc: "Toos uga soo iibso dukaamada Muqdisho & Hargeysa, iskaashatooyinka beeraha iyo xarumaha sumadaha leh.",
    avgDeliveryTime: "2 Saacadood Celcelis Gaarsiin",
    verifiedStoresCount: "500+ Dukaan oo La Hubiyay",
    customerTrustRate: "4.9★ Kalsoonida Macaamiisha",

    // Category Showcase
    shopByCategoryHeading: "Ku Iibso Qaybaha",
    shopByCategorySubtitle: "Baadh qaybaha ugu waaweyn ee loogu talagalay qoysaska iyo ganacsiyada Soomaaliyeed",
    viewAll: "Eeg Dhammaan",
    itemsCount: "badeeco",

    // Wholesale Banner
    wholesaleHeading: "Qiimaha Jumladaha",
    wholesaleHeadingHighlight: "oo Fudud",
    wholesaleSubtitle: "Ka hel qiimo dhimis weyn, soo iibsi fudud iyo adeeg gaadiid oo loogu talagalay dukaamada tafaariiqda iyo shirkadaha.",
    bulkSavingsTitle: "Kaydka Iibsiga Badan",
    bulkSavingsSubtitle: "Qiimo Ka Wanaagsan",
    bulkSavingsDesc: "Qiimo dhimis toos ah oo ka timid shirkadaha iyo ganacsatada la hubiyay ee Soomaaliyeed.",
    flexibleMoqTitle: "Tirada Ugu Yar oo Dabacsan",
    flexibleMoqSubtitle: "Dalbo Sidaada",
    flexibleMoqDesc: "Laga bilaabo kartoonno tijaabo ah ilaa jawaanno iyo kunteenarro buuxa.",
    fleetFulfillmentTitle: "Gaarsiinta Gaarka Ah ee Baabuurta",
    fleetFulfillmentSubtitle: "Gaadiid Gaar ah",
    fleetFulfillmentDesc: "Gaadiidka xamuulka ee Anzaloti-Delivery oo si gaar ah u dammaanad qaadaya xamuulkaaga.",
    startSourcing: "Bilow Soo Iibsiga",

    // Featured Wholesale Products
    featuredWholesaleHeading: "Badeecooyinka Jumladaha ee Caanka Ah",
    featuredWholesaleSubtitle: "Ganacsato la hubiyay, qiimaha jumladaha oo heer-heer ah, iyo gaarsiin xamuul oo dalka oo dhan ah",
    viewAllWholesale: "Eeg Dhammaan Badeecooyinka",
    addToCart: "Ku dar gaadhiga",
    addedToCart: "Waa Lagu Daray!",
    minOrderQty: "Ugu Yaraan: 5 Xabbo",

    // Footer
    footerSloganHeading: "Duni aad wax walba ka heli karto,",
    footerSloganSub: "oo gacantaada ku jirta.",
    footerSloganDesc: "Dunida oo dhan, gacantaada ku jirta. Ku xirnow dukaamada la aaminsan yahay ee Soomaaliyeed, ku raaxayso gaarsiinta gurigaaga ee Anzaloti-Delivery, oo ku bixi si fudud EVC Plus & ZAAD.",
    newsletterPlaceholder: "Geli emailkaaga si aad u hesho qiimo dhimis gaar ah...",
    subscribe: "Is-qor",
    bestPrices: "Qiimaha & Fursadaha Ugu Fiican",
    bestPricesDesc: "Dalabyada $50 ama ka badan",
    freeDelivery: "Gaarsiin Bilaash ah",
    freeDeliveryDesc: "Muqdisho & Hargeysa oo dhan",
    greatDailyDeal: "Qiimo Dhimis Maalinle ah",
    greatDailyDealDesc: "Markaad is-diiwaangeliso",
    wideAssortment: "Kala Duwanaansho Ballaran",
    wideAssortmentDesc: "Qiimo dhimis weyn maalin kasta",
    company: "Shirkadda",
    corporate: "Xafiiska Ganacsiga",
    popularCategories: "Qaybaha Ugu Caansan",
    merchantServices: "Ganacsiga & Gaarsiinta",
    addressMogadishu: "Xarunta Ganacsiga KM4, Muqdisho, Soomaaliya",
    workingHours: "07:00 - 22:00, Sabti - Khamiis (Jimco: 14:00 - 22:00)",
    rightsReserved: "© 2026 Anzaloti Inc. Xuquuqda oo dhan way dhowran tahay. Shabakadda Ganacsiga & Gaarsiinta Soomaaliya.",
    termsOfService: "Shuruudaha Adeegga",
    privacyPolicy: "Xeerka Qarsoodiga",
    deliveryPolicy: "Xeerka Gaarsiinta & Lacag Bixinta Aamin ka ah",

    // Common UI terms
    loading: "Fadlan sug...",
    pleaseWait: "Fadlan sug wax yar...",
    save: "Keydi",
    saveChanges: "Keydi Isbeddellada",
    cancel: "Jooji",
    delete: "Tirtir",
    edit: "Wax Ka Beddel",
    back: "Dib U Noqo",
    submit: "Gudbi",
    status: "Xaaladda",
    actions: "Ficilada",
    filter: "Kala Saar",
    all: "Dhammaan",
    price: "Qiimaha",
    quantity: "Tirada",
    total: "Wadarta Guud",
    subtotal: "Wadarta Hoose",
    deliveryFee: "Lacagta Gaarsiinta",
    orderId: "Lambarka Dalabka",
    customer: "Macaamiilka",
    phone: "Taleefanka",
    date: "Taariikhda",
    inStock: "Wuu Yaallaa",
    outOfStock: "Wuu Dhamaaday",
    noItemsFound: "Lama helin wax natiijo ah",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function useLanguage() {
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLang = mounted ? lang : "en";

  const t = (key: TranslationKey): string => {
    const dict = translations[currentLang] || translations.en;
    return dict[key] || translations.en[key] || String(key);
  };

  return {
    lang: currentLang,
    setLang,
    t,
    isMounted: mounted,
  };
}
