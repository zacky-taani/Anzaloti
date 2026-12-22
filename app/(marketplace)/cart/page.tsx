"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Truck,
  Store,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import { CartCalculationResult, CartItemInput, DEFAULT_DELIVERY_FEE } from "@/lib/marketplace";

export default function CartPage() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<CartItemInput[]>([]);
  const [calculation, setCalculation] = useState<CartCalculationResult | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);

  useEffect(() => {
    fetchCart();
  }, []);

  async function fetchCart() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to load your cart.");
      }
      setItems(data.items || []);
      setCalculation(data.calculation);
      setCartError(null);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : "Unable to load your cart.");
    } finally {
      setLoading(false);
    }
  }

  function recalc(cartItems: CartItemInput[]) {
    // Dynamic regrouping
    const groupsMap = new Map<string, any>();
    for (const item of cartItems) {
      const method = item.deliveryMethod || "Anzaloti-Delivery";
      const key = `${item.shopId}__${method}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          shopId: item.shopId,
          shopName: item.shopName,
          branchName: item.branchName,
          deliveryMethod: method,
          items: [],
          itemCount: 0,
          subtotal: 0,
          deliveryFee: method === "Anzaloti-Delivery" ? DEFAULT_DELIVERY_FEE : 0,
          shopTotal: 0,
        });
      }
      const group = groupsMap.get(key);
      group.items.push(item);
      group.itemCount += item.quantity;
      group.subtotal += item.unitPrice * item.quantity;
    }

    let subtotal = 0;
    let delFee = 0;
    const shopGroups: any[] = [];
    groupsMap.forEach((g) => {
      g.shopTotal = g.subtotal + g.deliveryFee;
      subtotal += g.subtotal;
      delFee += g.deliveryFee;
      shopGroups.push(g);
    });

    setCalculation({
      shopGroups,
      totalItemCount: cartItems.reduce((acc, i) => acc + i.quantity, 0),
      totalSubtotal: Math.round(subtotal * 100) / 100,
      totalDeliveryFee: Math.round(delFee * 100) / 100,
      grandTotal: Math.round((subtotal + delFee) * 100) / 100,
    });
  }

  async function updateQuantity(variantId: string, delta: number) {
    const item = items.find((entry) => entry.productVariantId === variantId);
    if (!item?.id) return;
    try {
      const response = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, quantity: Math.max(0, item.quantity + delta) }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setCartError(result.error || "Unable to update cart item.");
        return;
      }
      await fetchCart();
    } catch {
      setCartError("Network error while updating your cart.");
    }
  }

  async function removeItem(variantId: string) {
    const item = items.find((entry) => entry.productVariantId === variantId);
    if (!item?.id) return;
    try {
      const response = await fetch(`/api/cart?itemId=${encodeURIComponent(item.id)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setCartError(result.error || "Unable to remove cart item.");
        return;
      }
      await fetchCart();
    } catch {
      setCartError("Network error while removing the item.");
    }
  }

  function toggleDeliveryMethod(shopId: string, method: "Anzaloti-Delivery" | "Pickup") {
    const updated = items.map((item) => {
      if (item.shopId === shopId) {
        return { ...item, deliveryMethod: method };
      }
      return item;
    });
    setItems(updated);
    recalc(updated);
  }

  function proceedToCheckout() {
    // Save to localStorage and redirect
    if (typeof window !== "undefined") {
      localStorage.setItem("anzaloti_checkout_items", JSON.stringify(items));
    }
    router.push("/checkout");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Page Title & Language Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 border-b border-[#CCCBD0]/60 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171717] flex items-center gap-3">
              <ShoppingCart aria-hidden="true" className="w-[32px] h-[32px] text-[var(--icon-primary)]" />
              {lang === "en" ? "Shopping Cart" : "Gaadhiga Iibsiga"}
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              {lang === "en"
                ? "Review your items grouped by shop with separate delivery selections"
                : "Dib u eeg alaabtaada oo loo kala saaray dukaamada iyo gaadiidka"}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-[#CCCBD0] self-start sm:self-auto text-xs font-semibold shadow-sm">
            <span className="text-[#6B7280]">Language / Luqadda:</span>
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-full transition ${
                lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717] hover:bg-[#F4F5F7]"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("so")}
              className={`px-2.5 py-1 rounded-full transition ${
                lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717] hover:bg-[#F4F5F7]"
              }`}
            >
              SO
            </button>
          </div>
        </div>

        {cartError && (
          <div className="mt-6 rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-4 text-sm text-[#FF4747]" role="alert">
            {cartError}
          </div>
        )}

        {loading ? (
          <div className="mt-10 rounded-3xl border border-[#CCCBD0]/60 bg-white p-12 text-center text-sm text-[#6B7280]">
            {lang === "en" ? "Loading your cart..." : "Fadlan sug, soo dejinaya gaadhigaaga..."}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-[#CCCBD0]/60 mt-10 shadow-sm max-w-xl mx-auto">
            <div className="w-20 h-20 rounded-full bg-[#EFF4FF] text-[#03045E] flex items-center justify-center mx-auto mb-6">
              <ShoppingCart aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-2xl font-bold text-[#171717] mb-2">
              {lang === "en" ? "Your Cart is Empty" : "Gaadhigaagu Waa Madhan Yahay"}
            </h2>
            <p className="text-[#6B7280] text-sm mb-8">
              {lang === "en"
                ? "Browse the multi-vendor catalogue for electronics, fashion, furniture, groceries, and daily essentials."
                : "Dheeh suuqa Anzaloti oo ka hel elektaroonig, dhar, alaabta guriga, raashin, iyo waxyaabaha aad u baahan tahay."}
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl transition shadow-md shadow-[#03045E]/20"
            >
              {lang === "en" ? "Explore Marketplace" : "Baadh Suuqa"}
              <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            {/* Left: Multi-Shop Grouped Cart Items */}
            <div className="lg:col-span-8 space-y-6">
              {calculation?.shopGroups.map((group, idx) => (
                <div
                  key={`${group.shopId}-${idx}`}
                  className="bg-white rounded-2xl border border-[#CCCBD0]/70 p-6 shadow-sm overflow-hidden"
                >
                  {/* Shop Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#CCCBD0]/40 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center font-black text-sm">
                        <Store aria-hidden="true" className="w-[20px] h-[20px]" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#171717] text-base">{group.shopName}</h3>
                        <p className="text-xs text-[#6B7280]">{group.branchName || "Main Branch"}</p>
                      </div>
                    </div>

                    {/* Delivery Method Selector */}
                    <div className="flex items-center gap-1 bg-[#F4F5F7] p-1 rounded-xl border border-[#CCCBD0]/40 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleDeliveryMethod(group.shopId, "Anzaloti-Delivery")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                          group.deliveryMethod === "Anzaloti-Delivery"
                            ? "bg-white text-[#03045E] shadow-xs font-bold"
                            : "text-[#6B7280] hover:text-[#171717]"
                        }`}
                      >
                        <Truck aria-hidden="true" className="w-[16px] h-[16px]" />
                        <span>{lang === "en" ? "Delivery ($2.50)" : "Gaarsiin ($2.50)"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDeliveryMethod(group.shopId, "Pickup")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                          group.deliveryMethod === "Pickup"
                            ? "bg-white text-[#03045E] shadow-xs font-bold"
                            : "text-[#6B7280] hover:text-[#171717]"
                        }`}
                      >
                        <Store aria-hidden="true" className="w-[16px] h-[16px]" />
                        <span>{lang === "en" ? "Pickup ($0)" : "Iska Qaadasho ($0)"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="divide-y divide-[#CCCBD0]/30">
                    {group.items.map((item: CartItemInput) => (
                      <div
                        key={item.productVariantId}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="media-frame relative w-16 h-16 rounded-xl border border-[#CCCBD0]/40 overflow-hidden shrink-0">
                            <Image
                              src={item.productImage || "/products/trending/camel-milk.jpg"}
                              alt={item.productName}
                              fill
                              sizes="64px"
                              className="object-cover object-center"
                            />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-[#171717] leading-snug">
                              {item.productName}
                            </h4>
                            <p className="text-xs text-[#6B7280] mt-0.5">
                              ${item.unitPrice.toFixed(2)} {lang === "en" ? "each" : "xabbadiiba"}
                            </p>
                          </div>
                        </div>

                        {/* Quantity Controls & Total */}
                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                          <div className="flex items-center border border-[#CCCBD0] rounded-xl overflow-hidden bg-white">
                            <button
                              onClick={() => updateQuantity(item.productVariantId, -1)}
                              className="px-2.5 py-1 hover:bg-[#F4F5F7] text-[#171717] transition"
                              aria-label="Decrease quantity"
                            >
                              <Minus aria-hidden="true" className="w-[16px] h-[16px]" />
                            </button>
                            <span className="px-3 py-1 text-xs font-bold text-[#171717] min-w-[32px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.productVariantId, 1)}
                              className="px-2.5 py-1 hover:bg-[#F4F5F7] text-[#171717] transition"
                              aria-label="Increase quantity"
                            >
                              <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
                            </button>
                          </div>

                          <span className="font-black text-sm text-[#171717] min-w-[65px] text-right">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </span>

                          <button
                            onClick={() => removeItem(item.productVariantId)}
                            className="p-1.5 text-[#6B7280] hover:text-[#FF4747] transition rounded-lg hover:bg-[rgba(255,71,71,0.12)]"
                            aria-label="Remove item"
                          >
                            <Trash2 aria-hidden="true" className="w-[16px] h-[16px]" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shop Subtotal Footer */}
                  <div className="mt-2 pt-3 border-t border-[#CCCBD0]/30 flex items-center justify-between text-xs text-[#6B7280]">
                    <span>
                      {lang === "en" ? "Items Subtotal:" : "Isugeynta Alaabta:"}{" "}
                      <strong className="text-[#171717]">${group.subtotal.toFixed(2)}</strong> +{" "}
                      {lang === "en" ? "Delivery:" : "Gaadiid:"}{" "}
                      <strong className="text-[#171717]">${group.deliveryFee.toFixed(2)}</strong>
                    </span>
                    <span className="font-black text-sm text-[#03045E]">
                      {lang === "en" ? "Shop Total:" : "Wadarta Dukaanka:"} ${group.shopTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Order Summary Card */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-sm">
                <h3 className="font-black text-lg text-[#171717] pb-4 border-b border-[#CCCBD0]/40">
                  {lang === "en" ? "Order Summary" : "Faahfaahinta Kharashka"}
                </h3>

                <div className="space-y-3 py-4 text-sm divide-y divide-[#CCCBD0]">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>{lang === "en" ? "Items Subtotal" : "Isugeynta Alaabta"}</span>
                    <span className="font-bold text-[#171717]">
                      ${calculation?.totalSubtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#6B7280] pt-3">
                    <span>{lang === "en" ? "Total Delivery Fees" : "Wadarta Gaadiidka"}</span>
                    <span className="font-bold text-[#171717]">
                      ${calculation?.totalDeliveryFee.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline pt-4 text-base">
                    <span className="font-black text-[#171717]">
                      {lang === "en" ? "Grand Total" : "Wadarta Guud"}
                    </span>
                    <span className="text-2xl font-black text-[#03045E]">
                      ${calculation?.grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={proceedToCheckout}
                  className="w-full mt-6 py-4 bg-[#03045E] hover:bg-[#020344] text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#03045E]/25 transition transform active:scale-[0.99]"
                >
                  <span>{lang === "en" ? "Proceed to Checkout" : "U Gudub Bixinta"}</span>
                  <ArrowRight aria-hidden="true" className="w-[20px] h-[20px]" />
                </button>

                <div className="mt-6 pt-6 border-t border-[#CCCBD0]/40 space-y-3 text-xs text-[#6B7280]">
                  <div className="flex items-center gap-2 text-[#34BF87]">
                    <ShieldCheck aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                    <span>
                      {lang === "en"
                        ? "100% Buyer Protection & 48h Dispute Window"
                        : "Dammaanad Buuxda & 48 Saac oo Dacwad Furasho"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] shrink-0" />
                    <span>
                      {lang === "en"
                        ? "Manual Mobile Pay: EVC Plus, ZAAD, SAHAL"
                        : "Bixi adoo adeegsanaya EVC Plus, ZAAD ama SAHAL"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <AuthFooter />
    </div>
  );
}
