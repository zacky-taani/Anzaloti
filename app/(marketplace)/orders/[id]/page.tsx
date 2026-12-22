"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  MapPin,
  Package,
  ShieldAlert,
  Store,
  Truck,
  XCircle,
  Check,
  LoaderCircle,
} from "lucide-react";
import { OrderStatus } from "@/lib/marketplace";

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any>(null);
  const [orderError, setOrderError] = useState("");

  // Cancellation State
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Dispute State
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState("damaged");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [submittingDispute, setSubmittingDispute] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");

  const [phoneVerification, setPhoneVerification] = useState("");
  const [verifyingPhone, setVerifyingPhone] = useState(false);

  const fetchOrder = useCallback(async (phoneParam?: string) => {
    setLoading(true);
    setOrderError("");
    try {
      const url = phoneParam
        ? `/api/orders/${orderId}?phone=${encodeURIComponent(phoneParam)}`
        : `/api/orders/${orderId}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || !data.success || !data.order) throw new Error(data.error || "Unable to load this order.");
      setOrder(data.order);
    } catch (error) {
      setOrder(null);
      setOrderError(error instanceof Error ? error.message : "Unable to load this order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId) fetchOrder();
  }, [orderId, fetchOrder]);

  async function handleVerifyPhone(e: React.FormEvent) {
    e.preventDefault();
    if (!phoneVerification.trim()) return;
    setVerifyingPhone(true);
    try {
      await fetchOrder(phoneVerification.trim());
    } finally {
      setVerifyingPhone(false);
    }
  }

  async function handleCancelOrder(e: React.FormEvent) {
    e.preventDefault();
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: cancelReason,
          action: ["PendingPayment", "Paid"].includes(order.status) ? "cancel" : "request",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      setActionSuccess(data.message);
      setShowCancelModal(false);
      fetchOrder();
    } catch (err: any) {
      alert(err.message || "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  }

  async function handleRaiseDispute(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingDispute(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/dispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: disputeReason,
          description: disputeDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      setActionSuccess(lang === "en" ? "Dispute submitted successfully" : "Dacwada waa la gudbiyay");
      setShowDisputeModal(false);
      fetchOrder();
    } catch (err: any) {
      alert(err.message || "Failed to raise dispute");
    } finally {
      setSubmittingDispute(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
        <AuthHeader />
        <div className="flex-1 flex items-center justify-center p-12">
          <LoaderCircle size={32} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
        </div>
        <AuthFooter />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
        <AuthHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
          <p role="alert" className="text-sm text-[#FF4747]">{orderError || "Order data is unavailable."}</p>
          <button onClick={() => void fetchOrder()} className="rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white">Retry</button>
        </main>
        <AuthFooter />
      </div>
    );
  }

  // Stepper Stages
  const steps: { key: OrderStatus; labelEn: string; labelSo: string }[] = [
    { key: "PendingPayment", labelEn: "Pending Payment", labelSo: "Bixin Sugaya" },
    { key: "Paid", labelEn: "Paid", labelSo: "La Bixiyay" },
    { key: "Processing", labelEn: "Processing", labelSo: "Diyaarin" },
    { key: "InTransit", labelEn: "Out for Delivery", labelSo: "Wadada Ku Jira" },
    { key: "Delivered", labelEn: "Delivered", labelSo: "La Gaadhsiiyay" },
    { key: "Completed", labelEn: "Completed", labelSo: "Dhammaaday" },
  ];

  const statusOrderIndex: Record<string, number> = {
    PendingPayment: 0,
    Paid: 1,
    Processing: 2,
    ReadyForPickup: 3,
    ReadyForDelivery: 3,
    InTransit: 3,
    Delivered: 4,
    Completed: 5,
  };

  const currentStepIndex = statusOrderIndex[order.status] ?? 0;
  const isCancelled = order.status === "Cancelled";
  const isExpired = order.status === "Expired";
  const canCancelOrRequest = ["PendingPayment", "Paid", "Processing", "ReadyForPickup", "ReadyForDelivery", "InTransit"].includes(order.status);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#CCCBD0]/60 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
                {lang === "en" ? "Order" : "Dalabka"} #{order.orderNumber}
              </h1>
              <span
                className={`text-xs font-black px-3 py-1 rounded-full ${
                  order.status === "Paid" || order.status === "Delivered" || order.status === "Completed"
                    ? "bg-[#EFF4FF] text-[#34BF87]"
                    : order.status === "Cancelled" || order.status === "Expired"
                    ? "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
                    : "bg-[#EFF4FF] text-[#03045E]"
                }`}
              >
                {order.status}
              </span>
            </div>
            <p className="text-xs text-[#6B7280] mt-1">
              {lang === "en" ? "Placed from shop:" : "Laga dalbaday dukaanka:"}{" "}
              <strong className="text-[#171717]">{order.shop?.name}</strong>
            </p>
          </div>

          {/* Language Switch */}
          <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-[#CCCBD0] font-semibold text-xs self-start sm:self-auto shadow-xs">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717]"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("so")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717]"
              }`}
            >
              SO
            </button>
          </div>
        </div>

        {actionSuccess && (
          <div className="p-4 bg-[rgba(52,191,135,0.12)] border border-[#34BF87]/30 text-[#34BF87] text-xs font-bold rounded-2xl flex items-center gap-2">
            <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Live Stepper Tracker */}
        {!isCancelled && !isExpired && (
          <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-6">
              {lang === "en" ? "Live Order Journey" : "Hannaanka Socodka Dalabka"}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {steps.map((st, i) => {
                const isPastOrCurrent = i <= currentStepIndex;
                const isCurrent = i === currentStepIndex;
                return (
                  <div
                    key={st.key}
                    className={`p-4 rounded-2xl border text-center transition ${
                      isCurrent
                        ? "bg-[#EFF4FF] border-[#03045E] text-[#03045E] font-bold shadow-xs"
                        : isPastOrCurrent
                        ? "bg-[#EFF4FF] border-[#34BF87]/50 text-[#34BF87]"
                        : "bg-[#F4F5F7] border-[#CCCBD0] text-[#6B7280]"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center text-xs font-bold bg-white shadow-xs">
                      {isPastOrCurrent ? <Check size={16} aria-hidden="true" className="inline-block align-text-bottom" /> : i + 1}
                    </div>
                    <span className="text-xs block font-bold leading-tight">
                      {lang === "en" ? st.labelEn : st.labelSo}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Special Handover OTP Banner (for InTransit orders) */}
        {order.status === "InTransit" && (
          order.deliveryOtp ? (
            <div className="bg-[#03045E] rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2 text-[#FE974A] text-xs font-black uppercase tracking-wider">
                  <KeyRound aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>Doorstep Handover OTP / Lambarka Sirta Ah</span>
                </div>
                <h3 className="text-2xl font-black mb-1">
                  {lang === "en" ? "Courier is on the way!" : "Gaadhigii wuu soo socdaa!"}
                </h3>
                <p className="text-xs text-white/80 max-w-xl">
                  {lang === "en"
                    ? "Provide this 4-digit secret OTP to the courier when they deliver your parcel at your doorstep. Do NOT share it before verifying your items."
                    : "U sheeg lambarkan 4-ta god ah qofka alaabta kuu keena marka uu gurigaaga yimaado. Ha siinin ka hor inta aadan alaabta arag."}
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 text-center shrink-0">
                <span className="text-[10px] uppercase font-bold text-white/70 block mb-1">
                  Your Handover OTP
                </span>
                <span className="text-3xl font-mono font-black tracking-widest text-[#FE974A]">
                  {order.deliveryOtp}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-[#171717] rounded-3xl p-6 sm:p-8 text-white shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-[#FE974A] text-xs font-black uppercase tracking-wider">
                <KeyRound aria-hidden="true" className="w-[16px] h-[16px]" />
                <span>Protected Delivery OTP / Koodhka Sirta Ah</span>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">
                  {lang === "en"
                    ? "Verify phone number to view doorstep handover OTP"
                    : "Xaqiiji taleefankaaga si aad u aragto koodhka albaabka"}
                </h3>
                <p className="text-xs text-white/80 max-w-xl">
                  {lang === "en"
                    ? "To protect against unauthorized package interception, the 4-digit OTP is hidden. Enter the contact phone number used when placing this order to reveal it."
                    : "Ammaanka xirmadaada darted, koodhka waxa loo muujinayaa qofka dalbaday oo kaliya. Geli taleefankii aad ku dalbatay."}
                </p>
              </div>

              <form onSubmit={handleVerifyPhone} className="flex flex-col sm:flex-row gap-3 max-w-md pt-1">
                <input
                  type="tel"
                  value={phoneVerification}
                  onChange={(e) => setPhoneVerification(e.target.value)}
                  placeholder="+252 61..."
                  className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none flex-1 focus:border-[#34BF87]"
                />
                <button
                  type="submit"
                  disabled={verifyingPhone}
                  className="px-5 py-2.5 bg-[#34BF87] hover:bg-[#34BF87] text-white font-bold rounded-xl text-xs transition shadow-sm"
                >
                  {verifyingPhone
                    ? (lang === "en" ? "Verifying..." : "Hubin...")
                    : (lang === "en" ? "Reveal My OTP" : "Tus Koodhkayga")}
                </button>
              </form>
            </div>
          )
        )}

        {/* Order Details & Summary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Items & Status Timeline */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-black text-[#171717] pb-4 border-b border-[#CCCBD0]/40">
                {lang === "en" ? "Order Items" : "Alaabta Dalabka"}
              </h3>

              <div className="divide-y divide-[#CCCBD0] py-3">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="py-4 flex justify-between items-center text-sm">
                    <div>
                      <h4 className="font-bold text-[#171717]">{item.productName || "Product Item"}</h4>
                      <p className="text-xs text-[#6B7280]">
                        {item.quantity} x ${item.unitPrice.toFixed(2)}
                      </p>
                    </div>
                    <span className="font-black text-[#171717]">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#CCCBD0]/40 space-y-2 text-xs">
                <div className="flex justify-between text-[#6B7280]">
                  <span>{lang === "en" ? "Items Subtotal" : "Isugeynta Alaabta"}</span>
                  <span className="font-bold text-[#171717]">${order.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#6B7280]">
                  <span>{lang === "en" ? "Delivery Fee" : "Gaadiidka"}</span>
                  <span className="font-bold text-[#171717]">${order.deliveryFee?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t text-sm font-black text-[#171717]">
                  <span>{lang === "en" ? "Total Paid / Due" : "Wadarta Guud"}</span>
                  <span className="text-xl text-[#03045E]">${order.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Status History Timeline */}
            <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-black text-[#171717] pb-4 border-b border-[#CCCBD0]/40">
                {lang === "en" ? "Activity Timeline" : "Dhaqdhaqaaqa Dalabka"}
              </h3>

              <div className="space-y-4 pt-4">
                {order.statusHistory?.map((h: any, idx: number) => (
                  <div key={h.id || idx} className="flex items-start gap-3 text-xs">
                    <div className="w-6 h-6 rounded-full bg-[#EFF4FF] text-[#03045E] flex items-center justify-center font-bold shrink-0 mt-0.5">
                      <Check size={16} aria-hidden="true" className="inline-block align-text-bottom" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#171717]">{h.status}</span>
                        <span className="text-[10px] text-[#6B7280]">
                          {new Date(h.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-[#6B7280] mt-0.5">{h.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Shipping Address & Action Triggers */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-black text-[#171717] pb-3 border-b border-[#CCCBD0]/40">
                {lang === "en" ? "Delivery Details" : "Cinwaanka Soo Gaadhsiinta"}
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#6B7280] block font-medium">Recipient Name:</span>
                  <span className="font-bold text-[#171717]">{order.customerName}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Contact Phone:</span>
                  <span className="font-bold text-[#171717] font-mono">{order.contactPhone}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Delivery Address:</span>
                  <span className="font-medium text-[#171717]">{order.shippingAddress}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Delivery Method:</span>
                  <span className="font-bold text-[#03045E]">{order.deliveryMethod}</span>
                </div>
              </div>
            </div>

            {/* Actions: Cancel Order or Raise Dispute */}
            <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-sm space-y-3">
              <h3 className="text-base font-black text-[#171717] pb-3 border-b border-[#CCCBD0]/40">
                {lang === "en" ? "Order Actions" : "Tallaabooyinka"}
              </h3>

              {order.status === "PendingPayment" && (
                <Link
                  href="/checkout"
                  className="w-full py-3 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition"
                >
                  <span>{lang === "en" ? "Pay Now" : "Bixi Hadda"}</span>
                  <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                </Link>
              )}

              {canCancelOrRequest && !order.cancellationRequestedAt && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="w-full py-3 border border-[#FF4747]/30 text-[#FF4747] hover:bg-[rgba(255,71,71,0.12)] font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition"
                >
                  <XCircle aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>{["PendingPayment", "Paid"].includes(order.status)
                    ? (lang === "en" ? "Cancel Order" : "Jooji Dalabka")
                    : (lang === "en" ? "Request Cancellation" : "Codso Joojinta")}</span>
                </button>
              )}
              {order.cancellationRequestedAt && (
                <p className="rounded-xl bg-[rgba(254,151,74,0.12)] p-3 text-xs font-semibold text-[#FE974A]">
                  Cancellation request sent to the shop for review.
                </p>
              )}

              {order.status === "Delivered" && (
                <button
                  type="button"
                  onClick={() => setShowDisputeModal(true)}
                  className="w-full py-3 bg-[#EFF4FF] border border-[#FE974A] text-[#FE974A] hover:bg-[#EFF4FF] font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition"
                >
                  <ShieldAlert aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>
                    {lang === "en" ? "Raise a Dispute (48h Window)" : "Fur Dacwad (48 Saac Gudahood)"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* MODAL 1: CANCEL ORDER */}
        {showCancelModal && (
          <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#CCCBD0]">
              <h3 className="text-lg font-black text-[#171717] mb-2">
                {lang === "en" ? "Cancel Order?" : "Ma Hubtaa Inaad Joojiso Dalabka?"}
              </h3>
              <p className="text-xs text-[#6B7280] mb-4">
                {lang === "en"
                  ? ["PendingPayment", "Paid"].includes(order.status)
                    ? "Your order will be cancelled. Eligible stock reservations will be released."
                    : "The shop must review this request before the order can be cancelled."
                  : ["PendingPayment", "Paid"].includes(order.status)
                    ? "Dalabka waa la joojin doonaa, kaydka u qabsana waa la soo celin doonaa."
                    : "Dukaanka ayaa dib u eegi doona codsiga ka hor inta aan dalabka la joojin."}
              </p>

              <form onSubmit={handleCancelOrder} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    {lang === "en" ? "Reason for cancellation" : "Sababta aad u joojinayso"} *
                  </label>
                  <input
                    type="text"
                    required
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="e.g. Changed my mind / Ordered by mistake"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] text-xs outline-none focus:border-[#03045E]"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(false)}
                    className="flex-1 py-2.5 bg-[#F4F5F7] hover:bg-[#CCCBD0] font-bold rounded-xl text-xs text-[#171717] transition"
                  >
                    {lang === "en" ? "Keep Order" : "Ha Joojin"}
                  </button>
                  <button
                    type="submit"
                    disabled={cancelling}
                    className="flex-1 py-2.5 bg-[#FF4747] hover:bg-[#FF4747] font-bold rounded-xl text-xs text-white transition"
                  >
                    {cancelling ? "Submitting..." : ["PendingPayment", "Paid"].includes(order.status)
                      ? (lang === "en" ? "Confirm Cancel" : "Xaqiiji Joojinta")
                      : (lang === "en" ? "Send Request" : "Dir Codsiga")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: RAISE DISPUTE */}
        {showDisputeModal && (
          <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#CCCBD0]">
              <div className="flex items-center gap-2 text-[#FE974A] mb-2 font-black text-xs uppercase tracking-wider">
                <ShieldAlert aria-hidden="true" className="w-[20px] h-[20px]" />
                <span>Anzaloti Buyer Protection</span>
              </div>
              <h3 className="text-lg font-black text-[#171717] mb-2">
                {lang === "en" ? "Open Return / Dispute Request" : "Fur Dacwad Cusub"}
              </h3>
              <p className="text-xs text-[#6B7280] mb-4">
                {lang === "en"
                  ? "Opening a dispute holds the vendor's payout until admin arbitrates a resolution."
                  : "Furashada dacwadu waxay xannibaysaa lacag-bixinta dukaanka ilaa maamulku xal ka gaadho."}
              </p>

              <form onSubmit={handleRaiseDispute} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    {lang === "en" ? "Problem Type" : "Nooca Dhibaatada"} *
                  </label>
                  <select
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] text-xs outline-none focus:border-[#03045E] bg-white"
                  >
                    <option value="damaged">Damaged or spoiled item (Alaab waxyeelo gaadhay)</option>
                    <option value="incorrect">Incorrect item sent (Alaab khaldan oo la keenay)</option>
                    <option value="not_as_described">Not as described (Alaab aan u ekayn sidii lagu sheegay)</option>
                    <option value="missing_item">Missing items from parcel (Wax baa ka maqan xirmada)</option>
                    <option value="other">Other complaint (Cabasho kale)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    {lang === "en" ? "Detailed Description" : "Faahfaahin Buuxda"} *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={disputeDesc}
                    onChange={(e) => setDisputeDesc(e.target.value)}
                    placeholder="Describe what went wrong in detail..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] text-xs outline-none focus:border-[#03045E]"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDisputeModal(false)}
                    className="flex-1 py-2.5 bg-[#F4F5F7] hover:bg-[#CCCBD0] font-bold rounded-xl text-xs text-[#171717] transition"
                  >
                    {lang === "en" ? "Close" : "Xidh"}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingDispute}
                    className="flex-1 py-2.5 bg-[#FE974A] hover:bg-[#FE974A] font-bold rounded-xl text-xs text-white transition"
                  >
                    {submittingDispute ? "Submitting..." : lang === "en" ? "Submit Dispute" : "Gudbi Dacwada"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <AuthFooter />
    </div>
  );
}
