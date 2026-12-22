"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  Store,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

interface WishlistItem {
  id: string;
  slug: string;
  nameEn: string;
  nameSo: string;
  price: number;
  image: string;
  shopName: string;
}

export default function WishlistPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    // 1. Read wishlist
    loadWishlist();

    function onSync() {
      loadWishlist();
    }
    window.addEventListener("anzaloti-wishlist-updated", onSync);
    return () => window.removeEventListener("anzaloti-wishlist-updated", onSync);
  }, []);

  function loadWishlist() {
    try {
      const stored = localStorage.getItem("anzaloti_wishlist");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  function removeFromWishlist(id: string) {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    try {
      localStorage.setItem("anzaloti_wishlist", JSON.stringify(updated));
      window.dispatchEvent(new Event("anzaloti-wishlist-updated"));
    } catch {}
  }

  function moveToCart(item: WishlistItem) {
    try {
      const storedCart = localStorage.getItem("anzaloti_checkout_items");
      let list = storedCart ? JSON.parse(storedCart) : [];
      const existing = list.find((i: any) => i.productVariantId === item.id || i.productName === item.nameEn);
      if (existing) {
        existing.quantity += 1;
      } else {
        list.push({
          productVariantId: item.id,
          shopId: "shop_general",
          shopName: item.shopName,
          branchId: "branch_main",
          branchName: "Main Branch",
          productName: lang === "en" ? item.nameEn : item.nameSo,
          productImage: item.image,
          sku: `SKU-${item.id.slice(-6).toUpperCase()}`,
          quantity: 1,
          unitPrice: item.price,
          deliveryMethod: "Anzaloti-Delivery",
        });
      }
      localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
      window.dispatchEvent(new Event("anzaloti-cart-updated"));

      // Also remove from wishlist
      removeFromWishlist(item.id);

      setToastMessage(lang === "en" ? "Moved to shopping cart!" : "Waxa lagu wareejiyay gaadhiga!");
      setTimeout(() => setToastMessage(""), 3000);
    } catch {}
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#171717] tracking-tight flex items-center gap-3">
              <Heart aria-hidden="true" className="w-[32px] h-[32px] text-[#FF4747] fill-[#FF4747]" />
              <span>{lang === "en" ? "My Wishlist" : "Waxyaabaha aan Doortay"}</span>
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              {lang === "en"
                ? "Saved items you want to buy later or track price updates"
                : "Alaabta aad kaydsatay si aad dib ugu iibsato ama aad ula socoto"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#6B7280] bg-white px-3 py-1.5 rounded-full border border-[#CCCBD0]">
              {items.length} {lang === "en" ? "Saved Items" : "Alaab"}
            </span>
            {items.length > 0 && (
              <button
                onClick={() => {
                  setItems([]);
                  localStorage.removeItem("anzaloti_wishlist");
                  window.dispatchEvent(new Event("anzaloti-wishlist-updated"));
                }}
                className="text-xs text-[#FF4747] hover:underline font-bold"
              >
                {lang === "en" ? "Clear Wishlist" : "Nadiifi"}
              </button>
            )}
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="p-4 bg-[rgba(52,191,135,0.12)] border border-[#34BF87]/30 text-[#34BF87] text-sm font-bold rounded-2xl flex items-center gap-3 shadow-xs">
            <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] shrink-0" />
            <span>{toastMessage}</span>
            <Link href="/cart" className="ml-auto underline text-[#03045E]">
              {lang === "en" ? "View Cart" : "Eeg Gaadhiga"}
            </Link>
          </div>
        )}

        {/* Wishlist Items Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle size={32} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-12 text-center max-w-md mx-auto space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[rgba(255,71,71,0.12)] flex items-center justify-center text-[#FF4747] mx-auto">
              <Heart aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-xl font-bold text-[#171717]">
              {lang === "en" ? "Your wishlist is empty" : "Liiskaagu waa faaruq"}
            </h2>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Explore electronics, fashion, furniture, groceries, and daily essentials to add them to your wishlist."
                : "Sahmi elektaroonig, dhar, alaabta guriga, raashin, iyo waxyaabaha kale si aad u darsato."}
            </p>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#03045E] text-white font-bold rounded-xl text-sm shadow-md shadow-[#03045E]/20 hover:bg-[#020344] transition"
            >
              <span>{lang === "en" ? "Browse Marketplace" : "Sahmi Dukaanka"}</span>
              <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#CCCBD0]/60 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between group"
              >
                <div className="relative">
                  <div className="media-frame relative h-48 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.nameEn}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-center group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    aria-label="Remove item"
                    className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white text-[#6B7280] hover:text-[#FF4747] rounded-full shadow-sm transition"
                  >
                    <Trash2 aria-hidden="true" className="w-[16px] h-[16px]" />
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6B7280] mb-1">
                      <Store aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                      <span className="truncate">{item.shopName}</span>
                    </div>

                    <Link
                      href={`/product/${item.slug}`}
                      className="font-bold text-sm text-[#171717] hover:text-[#03045E] transition line-clamp-2"
                    >
                      {lang === "en" ? item.nameEn : item.nameSo}
                    </Link>

                    <div className="mt-2 text-xl font-black text-[#03045E]">
                      ${item.price.toFixed(2)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#CCCBD0]/40">
                    <button
                      onClick={() => moveToCart(item)}
                      className="flex-1 py-2.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
                    >
                      <ShoppingCart aria-hidden="true" className="w-[16px] h-[16px]" />
                      <span>{lang === "en" ? "Move to Cart" : "U wareeji Gaadhiga"}</span>
                    </button>
                    <Link aria-label="View product"
                      href={`/product/${item.slug}`}
                      className="p-2.5 border border-[#CCCBD0] hover:border-[#03045E] text-[#03045E] rounded-xl transition"
                    >
                      <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <AuthFooter />
    </div>
  );
}
