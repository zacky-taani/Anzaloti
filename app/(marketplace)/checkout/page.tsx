"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  ShoppingBag,
  MapPin,
  Phone,
  UserRound,
  FileText,
  ShieldCheck,
  CreditCard,
  ArrowRight,
  CheckCircle2,
  Copy,
  UploadCloud,
  AlertCircle,
  Truck,
  Store,
} from "lucide-react";
import {
  CartItemInput,
  calculateCartGroups,
  CartCalculationResult,
  PAYMENT_PROVIDERS,
  ManualPaymentMethod,
} from "@/lib/marketplace";

function isCartItemInput(value: unknown): value is CartItemInput {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productVariantId === "string" &&
    typeof item.shopId === "string" &&
    typeof item.shopName === "string" &&
    typeof item.branchId === "string" &&
    typeof item.productName === "string" &&
    Number.isInteger(item.quantity) &&
    typeof item.unitPrice === "number" &&
    (item.deliveryMethod === undefined ||
      item.deliveryMethod === "Anzaloti-Delivery" ||
      item.deliveryMethod === "Pickup")
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [items, setItems] = useState<CartItemInput[]>([]);
  const [calc, setCalc] = useState<CartCalculationResult | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+252 ");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [checkoutLoadError, setCheckoutLoadError] = useState("");

  // Payment State (After order placed)
  const [createdOrders, setCreatedOrders] = useState<any[] | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<ManualPaymentMethod>("EVCPlus");
  const [senderPhone, setSenderPhone] = useState("");
  const [referenceCode, setReferenceCode] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("anzaloti_checkout_items");
    if (!stored) return;
    try {
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed) || !parsed.every(isCartItemInput)) {
        throw new Error("Saved checkout items are invalid.");
      }
      const checkoutItems = parsed;
      setItems(checkoutItems);
      setCalc(checkoutItems.length > 0 ? calculateCartGroups(checkoutItems) : null);
    } catch (error) {
      console.error("[Checkout Items Error]", error);
      setCheckoutLoadError("Your saved cart could not be loaded. Return to the cart and try again.");
      setItems([]);
      setCalc(null);
    }
  }, []);

  function copyToClipboard(text: string, key: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setOrderError("");

    if (items.length === 0) {
      setOrderError("Your cart is empty. Add products before placing an order.");
      return;
    }
    const objectId = /^[a-f\d]{24}$/i;
    if (items.some((item) => !objectId.test(item.productVariantId) || !objectId.test(item.branchId))) {
      setOrderError("A cart item is not linked to a live product. Remove it, then add the product again from the catalog.");
      return;
    }
    if (!name.trim()) {
      setOrderError(lang === "en" ? "Please enter your name" : "Fadlan geli magacaaga");
      return;
    }
    if (phone.trim().length < 8) {
      setOrderError(lang === "en" ? "Please enter a valid phone number" : "Fadlan geli lambar sax ah");
      return;
    }
    if (!address.trim()) {
      setOrderError(lang === "en" ? "Please enter your delivery address" : "Fadlan geli cinwaankaaga");
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          contactPhone: phone,
          shippingAddress: address,
          notes,
          items,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to place order");
      }

      setCreatedOrders(data.orders);
      setSenderPhone(phone); // Prefill payment phone
    } catch (err: any) {
      setOrderError(err.message || "Failed to process checkout");
    } finally {
      setPlacingOrder(false);
    }
  }

  async function handleManualPaySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOrders || createdOrders.length === 0) return;

    if (!senderPhone.trim()) {
      alert(lang === "en" ? "Please enter the phone number you paid from" : "Fadlan geli lambarka aad ka bixisay lacagta");
      return;
    }
    if (!referenceCode.trim()) {
      alert(lang === "en" ? "Please enter the payment transaction reference ID" : "Fadlan geli lambarka tixraaca (Transaction ID)");
      return;
    }

    setSubmittingPayment(true);
    try {
      // Submit payment for each created order
      for (const order of createdOrders) {
        const res = await fetch("/api/payments/manual-pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            method: selectedMethod,
            senderPhone,
            referenceCode,
            amount: order.total,
            screenshotUrl,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Payment submission failed");
        }
      }

      setPaymentSuccess(true);
      if (typeof window !== "undefined") {
        localStorage.removeItem("anzaloti_checkout_items");
      }
    } catch (err: any) {
      alert(err.message || "Failed to submit manual payment");
    } finally {
      setSubmittingPayment(false);
    }
  }

  const activeProvider = PAYMENT_PROVIDERS[selectedMethod];
  const grandTotal = calc?.grandTotal || 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 border-b border-[#CCCBD0]/60 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171717] flex items-center gap-3">
              <CreditCard aria-hidden="true" className="w-[32px] h-[32px] text-[var(--icon-primary)]" />
              {createdOrders
                ? lang === "en"
                  ? "Complete Mobile Money Payment"
                  : "Dhammaystir Bixinta Lacagta"
                : lang === "en"
                ? "Checkout & Delivery Details"
                : "Faahfaahinta Soo Gaadhsiinta"}
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              {createdOrders
                ? lang === "en"
                  ? "Follow the instructions below to transfer via EVC Plus, ZAAD or SAHAL"
                  : "Raac tilmaamaha si aad ugu soo dirto EVC Plus, ZAAD ama SAHAL"
                : lang === "en"
                ? "Enter your delivery address and contact information to confirm your order"
                : "Geli cinwaankaaga iyo macluumaadka si aad u xaqiijiso dalabkaaga"}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-[#CCCBD0] self-start sm:self-auto text-xs font-semibold shadow-sm">
            <span className="text-[#6B7280]">Language:</span>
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

        {/* VIEW 1: PAYMENT SUBMISSION COMPLETED */}
        {paymentSuccess ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl p-10 border border-[#34BF87]/40 text-center shadow-lg my-12">
            <div className="w-20 h-20 bg-[#EFF4FF] text-[#34BF87] rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 aria-hidden="true" className="w-[32px] h-[32px]" />
            </div>
            <h2 className="text-2xl font-black text-[#171717] mb-2">
              {lang === "en" ? "Payment Under Review!" : "Lacag-bixinta Waa La Helay!"}
            </h2>
            <p className="text-[#6B7280] text-sm mb-6 leading-relaxed">
              {lang === "en"
                ? "Thank you! Your payment details have been submitted. Our admin team will verify the merchant receipt and confirm your order shortly."
                : "Mahadsanid! Faahfaahinta lacag-bixintaada waa la gudbiyay. Maamulka ayaa hubin doona tixraaca ka dibna dalabkaaga xaqiijin doona."}
            </p>

            <div className="bg-[#F4F5F7] rounded-2xl p-4 text-xs text-left mb-6 space-y-2 border border-[#CCCBD0]/40">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Orders Generated:</span>
                <span className="font-bold text-[#171717]">{createdOrders?.length} shop order(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Payment Method:</span>
                <span className="font-bold text-[#03045E]">{selectedMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Transaction Reference:</span>
                <span className="font-mono font-bold text-[#171717]">{referenceCode}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/"
                className="flex-1 py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl transition text-center shadow-md shadow-[#03045E]/20 text-sm"
              >
                {lang === "en" ? "Return to Marketplace" : "Ku Laabo Suuqa"}
              </Link>
            </div>
          </div>
        ) : createdOrders ? (
          /* VIEW 2: MANUAL PAY SCREEN (Phase 8) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            {/* Left: 3 Provider Cards & Instructions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
                <h3 className="text-xl font-black text-[#171717] mb-4">
                  {lang === "en" ? "Select Mobile Payment Method" : "Dooro Habka Lacag-bixinta"}
                </h3>

                {/* 3 Provider Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  {(["EVCPlus", "ZAAD", "SAHAL"] as ManualPaymentMethod[]).map((m) => {
                    const prov = PAYMENT_PROVIDERS[m];
                    const isSelected = selectedMethod === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMethod(m)}
                        className={`p-4 rounded-2xl border-2 text-left transition transform active:scale-95 ${
                          isSelected
                            ? "border-[#03045E] bg-[#EFF4FF] shadow-sm"
                            : "border-[#CCCBD0]/60 bg-white hover:border-[#6B7280]"
                        }`}
                      >
                        <div
                          className="w-10 h-10 rounded-xl mb-3 flex items-center justify-center font-black text-white text-xs"
                          style={{ backgroundColor: prov.color }}
                        >
                          {m === "EVCPlus" ? "EVC" : m}
                        </div>
                        <h4 className="font-bold text-sm text-[#171717]">{prov.name}</h4>
                        <span className="text-[11px] text-[#6B7280] font-medium block mt-1">
                          Merchant: {prov.merchantNumber}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Step-by-Step Instructions Box */}
                <div className="bg-[#F4F5F7] rounded-2xl p-6 border border-[#CCCBD0]/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                      {lang === "en" ? "Payment Instructions" : "Tilmaamaha Bixinta"}
                    </span>
                    <span className="text-xs font-bold text-[#03045E]">{activeProvider.name}</span>
                  </div>

                  <p className="text-sm font-medium text-[#171717] leading-relaxed">
                    {lang === "en" ? activeProvider.instructionsEn : activeProvider.instructionsSo}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="bg-white p-3 rounded-xl border border-[#CCCBD0]/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#6B7280] uppercase block">Merchant Number</span>
                        <span className="font-mono font-black text-base text-[#171717]">
                          {activeProvider.merchantNumber}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(activeProvider.merchantNumber, "merchant")}
                        className="p-1.5 hover:bg-[#F4F5F7] rounded-lg text-[#6B7280] text-xs flex items-center gap-1 font-bold"
                      >
                        <Copy aria-hidden="true" className="w-[16px] h-[16px]" />
                        {copiedKey === "merchant" ? "Copied!" : "Copy"}
                      </button>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-[#CCCBD0]/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#6B7280] uppercase block">Exact Amount</span>
                        <span className="font-mono font-black text-base text-[#03045E]">
                          ${grandTotal.toFixed(2)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(grandTotal.toFixed(2), "amount")}
                        className="p-1.5 hover:bg-[#F4F5F7] rounded-lg text-[#6B7280] text-xs flex items-center gap-1 font-bold"
                      >
                        <Copy aria-hidden="true" className="w-[16px] h-[16px]" />
                        {copiedKey === "amount" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 15-Minute Expiry Countdown Notice */}
                <div className="mt-6 flex items-center gap-3 p-4 bg-[#EFF4FF] rounded-2xl border border-[#FE974A]/40 text-xs text-[#171717]">
                  <AlertCircle aria-hidden="true" className="w-[20px] h-[20px] text-[#FE974A] shrink-0" />
                  <span>
                    {lang === "en"
                      ? "Your inventory is reserved for 15 minutes. Please complete the transfer and submit your transaction code below to secure your items."
                      : "Alaabta waxaa kuu heysaa nidaamku 15 daqiiqo. Fadlan bixi lacagta oo geli koodhka tixraaca si dalabkaagu u dhicin."}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Payment Confirmation Form */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
                <h3 className="text-xl font-black text-[#171717] mb-2">
                  {lang === "en" ? "Confirm Your Payment" : "Xaqiiji Lacag-Bixintaada"}
                </h3>
                <p className="text-xs text-[#6B7280] mb-6">
                  {lang === "en"
                    ? "Enter the transaction details after completing the transfer on your phone"
                    : "Geli xogta lacag-bixinta ka dib markii aad taleefankaaga ka dirtay"}
                </p>

                <form onSubmit={handleManualPaySubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Sender Phone Number" : "Lambarka Lacagta Laga Diray"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="+252 61 XXX XXXX"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Transaction / Reference ID" : "Lambarka Tixraaca (Transaction ID)"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={referenceCode}
                      onChange={(e) => setReferenceCode(e.target.value)}
                      placeholder="e.g. TXN-884920 or SMS receipt ID"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Screenshot or Receipt URL (Optional)" : "Sawirka Resiidka (Ikhtiyaari)"}
                    </label>
                    <input
                      type="text"
                      value={screenshotUrl}
                      onChange={(e) => setScreenshotUrl(e.target.value)}
                      placeholder="https://... or upload path"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingPayment}
                    className="w-full py-4 mt-6 bg-[#03045E] hover:bg-[#020344] disabled:opacity-60 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#03045E]/25 transition"
                  >
                    {submittingPayment ? (
                      <span>{lang === "en" ? "Verifying..." : "Hubinayaa..."}</span>
                    ) : items.length === 0 ? (
                      <div className="mt-8 rounded-3xl border border-[#CCCBD0]/70 bg-white p-10 text-center shadow-sm">
                        <p className="font-bold text-[#171717]">
                          {checkoutLoadError || "Your cart is empty. Add products before checkout."}
                        </p>
                        <Link href="/cart" className="mt-5 inline-flex rounded-xl bg-[#03045E] px-5 py-3 text-sm font-bold text-white">
                          Return to cart
                        </Link>
                      </div>
                    ) : (
                      <>
                        <span>{lang === "en" ? "I Have Paid" : "Waan Bixiyay Lacagta"}</span>
                        <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px]" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          /* VIEW 3: CHECKOUT ADDRESS & REVIEW FORM */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            {/* Left: Customer Info & Address Form */}
            <div className="lg:col-span-7 space-y-6">
              <form onSubmit={handlePlaceOrder} className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm space-y-6">
                <h3 className="text-xl font-black text-[#171717] pb-4 border-b border-[#CCCBD0]/40 flex items-center gap-2">
                  <UserRound aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)]" />
                  {lang === "en" ? "Delivery & Contact Information" : "Macluumaadka Gaarsiinta & Xidhiidhka"}
                </h3>

                {orderError && (
                  <div className="p-4 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 text-[#FF4747] rounded-xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                    <span>{orderError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Full Name" : "Magacaaga Oo Buuxa"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ahmed Omar Hassan"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Mobile Phone Number" : "Lambarka Taleefanka"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+252 61 511 2233"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white font-mono"
                    />
                    <span className="text-[11px] text-[#6B7280] mt-1 block">
                      {lang === "en"
                        ? "Used for mobile money confirmation and courier doorstep handover OTP"
                        : "Waxaa loo isticmaali doonaa xaqiijinta lacagta iyo lambarka sirta ah ee gaadhiga"}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Detailed Delivery Address" : "Cinwaanka Faahfaahsan"} *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="City, District, Street / Neighborhood, Landmark (e.g. Mogadishu, Hodan, Near Taleex)"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      {lang === "en" ? "Order Notes / Special Instructions" : "Fariin Gaar Ah (Ikhtiyaari)"}
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Call before arrival"
                      className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/15 bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="w-full py-4 bg-[#03045E] hover:bg-[#020344] disabled:opacity-60 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#03045E]/25 transition transform active:scale-[0.99]"
                >
                  {placingOrder ? (
                    <span>{lang === "en" ? "Reserving Stock & Placing Order..." : "Diyaarinayaa Dalabka..."}</span>
                  ) : (
                    <>
                      <span>{lang === "en" ? "Place Order & Pay with Mobile Money" : "Gudbi Dalabka & Bixi Lacagta"}</span>
                      <ArrowRight aria-hidden="true" className="w-[20px] h-[20px]" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right: Order Summary Preview */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
                <h3 className="font-black text-lg text-[#171717] pb-4 border-b border-[#CCCBD0]/40">
                  {lang === "en" ? "Items in this Order" : "Alaabta Dalabkan Ku Jirta"}
                </h3>

                <div className="divide-y divide-[#CCCBD0] py-3 space-y-3">
                  {items.map((item) => (
                    <div key={item.productVariantId} className="flex justify-between items-center gap-3 text-xs pt-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="media-frame relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                          <Image
                            src={item.productImage || "/products/trending/camel-milk.jpg"}
                            alt={item.productName}
                            fill
                            sizes="48px"
                            className="object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#171717] block truncate">{item.productName}</span>
                          <span className="text-[#6B7280]">
                            {item.quantity} x ${item.unitPrice.toFixed(2)} ({item.shopName})
                          </span>
                        </div>
                      </div>
                      <span className="font-black text-[#171717]">
                        ${(item.quantity * item.unitPrice).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-4 border-t border-[#CCCBD0]/40 text-sm">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>{lang === "en" ? "Items Subtotal" : "Isugeynta Alaabta"}</span>
                    <span className="font-bold text-[#171717]">${calc?.totalSubtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-[#6B7280]">
                    <span>{lang === "en" ? "Delivery Fee" : "Kharashka Gaadiidka"}</span>
                    <span className="font-bold text-[#171717]">${calc?.totalDeliveryFee.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-baseline pt-3 border-t border-[#CCCBD0] text-base">
                    <span className="font-black text-[#171717]">
                      {lang === "en" ? "Total Due" : "Wadarta Guud"}
                    </span>
                    <span className="text-2xl font-black text-[#03045E]">
                      ${calc?.grandTotal.toFixed(2)}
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
