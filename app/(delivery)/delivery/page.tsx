"use client";

import { useState, useEffect } from "react";
import {
  Truck,
  MapPin,
  Phone,
  KeyRound,
  CheckCircle2,
  DollarSign,
  Award,
  Star,
  Power,
  Navigation,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { CourierTier, DELIVERY_FEES } from "@/lib/delivery";
import { useLanguageStore } from "@/lib/i18n";

type CourierRoute = {
  id: string;
  routeNumber: string;
  status: string;
  orderId: string;
  orderNumber: string;
  shopName: string;
  pickupAddress: string;
  pickupPhone: string;
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
  estimatedFee: number;
  itemsCount: number;
};

export default function CourierDashboardPage() {
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [kycStatus, setKycStatus] = useState("Pending");

  // Courier Profile State
  const [tier, setTier] = useState<CourierTier>("Active");
  const [walletBalance, setWalletBalance] = useState(0);
  const [rating, setRating] = useState(0);
  const [totalDeliveries, setTotalDeliveries] = useState(0);

  // Active Route State
  const [activeRoute, setActiveRoute] = useState<CourierRoute | null>(null);

  // OTP Handover Modal
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [handoverSuccess, setHandoverSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Cashout Modal
  const [showCashoutModal, setShowCashoutModal] = useState(false);
  const [cashoutSuccess, setCashoutSuccess] = useState("");

  useEffect(() => {
    async function loadCourierProfile() {
      try {
        const response = await fetch("/api/delivery/couriers");
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to load courier profile.");
        setIsOnline(data.courier.status === "Online");
        setIsApproved(data.courier.isApproved);
        setKycStatus(data.courier.kycStatus);
        setTier(data.courier.tier);
        setWalletBalance(data.courier.walletBalance);
        setRating(data.courier.rating);
        setTotalDeliveries(data.courier.totalDeliveries);
        if (data.courier.isApproved) {
          const routeResponse = await fetch("/api/delivery/routes");
          const routeData = await routeResponse.json();
          if (!routeResponse.ok || !routeData.success) throw new Error(routeData.error || "Unable to load assigned route.");
          setActiveRoute(routeData.activeRoute);
        } else {
          setActiveRoute(null);
        }
      } catch (error) {
        setErrorMsg(error instanceof Error ? error.message : "Unable to load courier profile.");
      } finally {
        setProfileLoaded(true);
      }
    }
    void loadCourierProfile();
  }, []);

  async function handleToggleStatus() {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/delivery/couriers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          status: !isOnline ? "Online" : "Offline",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not update courier status.");
      setIsOnline(data.courier.status === "Online");
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Could not update courier status.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteHandover(e: React.FormEvent) {
    e.preventDefault();
    if (!activeRoute) {
      setErrorMsg("No active delivery route is available.");
      return;
    }
    if (!enteredOtp || enteredOtp.length !== 4) {
      setErrorMsg(lang === "en" ? "Please enter the 4-digit OTP" : "Fadlan geli 4-ta god ee OTP-ga");
      return;
    }

    setVerifying(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/delivery/handover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId: activeRoute.id,
          orderId: activeRoute.orderId,
          deliveryOtp: enteredOtp,
          recipientName: recipientName || activeRoute.customerName,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to verify handover OTP");
      }

      setHandoverSuccess(true);
      const profileResponse = await fetch("/api/delivery/couriers");
      const profileData = await profileResponse.json();
      if (!profileResponse.ok || !profileData.success) throw new Error(profileData.error || "Handover completed but courier totals could not be refreshed.");
      setWalletBalance(profileData.courier.walletBalance);
      setTotalDeliveries(profileData.courier.totalDeliveries);
      setTier(profileData.courier.tier);

      setTimeout(() => {
        setShowOtpModal(false);
        setHandoverSuccess(false);
        setActiveRoute(null); // Route completed!
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid OTP code");
    } finally {
      setVerifying(false);
    }
  }

  function handleRequestCashout() {
    if (walletBalance < DELIVERY_FEES.MIN_COURIER_CASHOUT) {
      alert(`Minimum cashout is $${DELIVERY_FEES.MIN_COURIER_CASHOUT}`);
      return;
    }
    setCashoutSuccess("Cashout requests are not connected to a payment provider yet. No funds have been transferred.");
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-black text-[#171717] dark:text-white font-sans p-4 sm:p-8 space-y-8 transition-colors duration-150">
      {/* Top Banner & Online Toggle */}
      <div className="bg-white dark:bg-[#242424] rounded-3xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#03045E] text-white flex items-center justify-center font-black shadow-md shadow-[#03045E]/20">
            <Truck aria-hidden="true" className="w-[32px] h-[32px]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#171717] dark:text-white tracking-tight">
                Anzaloti-Delivery
              </h1>
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  isOnline ? "bg-[#34BF87]/15 text-[#34BF87]" : "bg-[#F4F5F7] dark:bg-[#3D3D3D] text-[#6B7280] dark:text-[#6B7280]"
                }`}
              >
                {!profileLoaded ? "Loading" : isApproved ? (isOnline ? "Online (Active)" : "Offline") : `KYC ${kycStatus}`}
              </span>
            </div>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-0.5">
              Mogadishu Fleet Dispatch • Doorstep OTP Delivery Console
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switch */}
          <div className="flex items-center gap-1 bg-[#F4F5F7] dark:bg-[#1E1E1E] px-2.5 py-1 rounded-full border border-[#CCCBD0] dark:border-[#3D3D3D] font-semibold text-xs">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717] dark:text-white"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("so")}
              className={`px-2 py-0.5 rounded-full transition ${
                lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717] dark:text-white"
              }`}
            >
              SO
            </button>
          </div>

          {/* Online Toggle Button */}
          <button
            onClick={handleToggleStatus}
            disabled={loading || !isApproved || !profileLoaded}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-xs ${
              isOnline
                ? "bg-[#34BF87] text-white hover:bg-[#34BF87]"
                : "bg-[#CCCBD0] dark:bg-[#3D3D3D] text-[#171717] dark:text-white hover:bg-[#CCCBD0] dark:hover:bg-[#3D3D3D]"
            }`}
          >
            <Power aria-hidden="true" className="w-[16px] h-[16px]" />
            <span>{loading ? "Updating..." : isOnline ? "Go Offline" : "Go Online"}</span>
          </button>
        </div>
      </div>
      {errorMsg && <div role="alert" className="rounded-xl border border-[#FF4747]/30 dark:border-[#FF4747]/40 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] p-3 text-sm text-[#FF4747] dark:text-[#FF4747]">{errorMsg}</div>}
      {profileLoaded && !isApproved && (
        <div role="status" className="rounded-2xl border border-[#FE974A]/30 dark:border-[#FE974A]/40 bg-[rgba(254,151,74,0.12)] dark:bg-[#2A2219] p-4 text-sm text-[#FE974A] dark:text-[#FE974A]">
          Your courier application is {kycStatus.toLowerCase()}. You cannot go online or receive dispatches until Platform Logistics completes your document, mobile-money, and safety review.
        </div>
      )}

      {/* Courier Stats 4-Card Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Wallet Balance */}
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Wallet Balance" : "Haraaga Jeebka"}
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] dark:bg-[#03045E]/15 text-[#03045E] flex items-center justify-center">
              <DollarSign aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#03045E] mb-2">${walletBalance.toFixed(2)}</div>
          <button
            onClick={() => setShowCashoutModal(true)}
            className="w-full py-2 bg-[#F4F5F7] dark:bg-[#1E1E1E] hover:bg-[#E1EAFF] dark:hover:bg-[#03045E]/20 text-[#03045E] font-bold rounded-lg text-xs transition"
          >
            {lang === "en" ? "Request Cashout ($10 min)" : "Codso Lacag-bixin (Ugu yaraan $10)"}
          </button>
        </div>

        {/* Courier Tier */}
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Courier Tier" : "Heerka Darawalka"}
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] dark:bg-[#FE974A]/15 text-[#FE974A] flex items-center justify-center">
              <Award aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-xl font-black text-[#171717] dark:text-white">{tier}</div>
          <span className="text-[11px] text-[#34BF87] font-semibold mt-2">
            {lang === "en" ? "Top Priority Dispatch Route" : "Mudnaanta Koowaad ee Gaarsiinta"}
          </span>
        </div>

        {/* Rating */}
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Customer Rating" : "Qiimaynta Macaamiisha"}
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#34BF87]/15 text-[#34BF87] flex items-center justify-center">
              <Star aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#171717] dark:text-white"><Star size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {rating}</div>
          <span className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] font-medium mt-2">
            {lang === "en" ? `Based on ${totalDeliveries} ratings` : `Laga keenay ${totalDeliveries} qiimayn`}
          </span>
        </div>

        {/* Total Deliveries */}
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0]/70 dark:border-[#3D3D3D] p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Completed Trips" : "Dalabaadka La Geeyay"}
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] dark:bg-[#03045E]/15 text-[#03045E] flex items-center justify-center">
              <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#171717]">{totalDeliveries}</div>
          <span className="text-[11px] text-[#6B7280] font-medium mt-2">
            {lang === "en" ? "Doorstep OTP Verified" : "Lagu Xaqiijiyay OTP-ga Albaabka"}
          </span>
        </div>
      </div>

      {/* Assigned Route / Active Trip Section */}
      <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#CCCBD0]/40 gap-3">
          <div>
            <h2 className="text-xl font-black text-[#171717] flex items-center gap-2">
              <Navigation aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)]" />
              {activeRoute ? (
                <span>
                  {lang === "en" ? "Active Dispatch Route" : "Wadada Dalabka ee Hadda"}:{" "}
                  {activeRoute.routeNumber}
                </span>
              ) : (
                <span>                {lang === "en" ? "No Active Dispatch Route" : "Ma Jiro Jid Gaarsiin Hadda Socda"}</span>
              )}
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {activeRoute
                ? "Collect items from merchant hub and deliver to customer doorstep"
                : "Stand by for new incoming orders in your zone"}
            </p>
          </div>

          {activeRoute && (
            <span className="text-sm font-black text-[#03045E] bg-[#EFF4FF] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
              Earnings: ${activeRoute.estimatedFee.toFixed(2)}
            </span>
          )}
        </div>

        {activeRoute ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Pickup & Delivery Steps */}
            <div className="lg:col-span-7 space-y-4">
              {/* Step 1: Pickup */}
              <div className="p-4 bg-[#F4F5F7] rounded-2xl border border-[#CCCBD0]/60 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#03045E]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#03045E] text-white flex items-center justify-center text-[10px]">
                      1
                    </span>
                    PICKUP: {activeRoute.shopName}
                  </span>
                  <a
                    href={`tel:${activeRoute.pickupPhone}`}
                    className="flex items-center gap-1 text-[#03045E] hover:underline"
                  >
                    <Phone aria-hidden="true" className="w-[16px] h-[16px]" />
                    Call Hub
                  </a>
                </div>
                <p className="text-xs text-[#171717] font-medium pl-6">
                  {activeRoute.pickupAddress}
                </p>
                <div className="pl-6 text-[11px] text-[#6B7280]">
                  Parcel contains: {activeRoute.itemsCount} packed items for Order #{activeRoute.orderNumber}
                </div>
              </div>

              {/* Step 2: Dropoff */}
              <div className="p-4 bg-[#EFF4FF] rounded-2xl border border-[#03045E]/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#03045E]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#03045E] text-white flex items-center justify-center text-[10px]">
                      2
                    </span>
                    DELIVERY: {activeRoute.customerName}
                  </span>
                  <a
                    href={`tel:${activeRoute.customerPhone}`}
                    className="flex items-center gap-1 text-[#03045E] hover:underline"
                  >
                    <Phone aria-hidden="true" className="w-[16px] h-[16px]" />
                    Call Customer
                  </a>
                </div>
                <p className="text-xs text-[#171717] font-medium pl-6">
                  {activeRoute.deliveryAddress}
                </p>
                <div className="pl-6 text-[11px] text-[#03045E] font-bold flex items-center gap-1">
                  <ShieldCheck aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>Mandatory 4-digit Customer Handover OTP Required</span>
                </div>
              </div>
            </div>

            {/* Right: Handover Action Button */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="bg-[#EFF4FF] rounded-2xl border border-[#FE974A]/40 p-6 text-center space-y-4">
                <div className="w-12 h-12 bg-white rounded-full mx-auto flex items-center justify-center text-[#FE974A] shadow-xs">
                  <KeyRound aria-hidden="true" className="w-[24px] h-[24px]" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-[#171717]">
                    {lang === "en" ? "At Customer Doorstep?" : "Ma Joogtaa Albaabka Macaamiilka?"}
                  </h3>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {lang === "en"
                      ? "Ask the customer for their secret 4-digit OTP code to verify handover."
                      : "Weydii macaamiilka lambarka sirta ah ee 4-ta god ah si aad ugu wareejiso alaabta."}
                  </p>
                </div>

                <button
                  onClick={() => setShowOtpModal(true)}
                  className="w-full py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-black rounded-xl text-xs transition shadow-md shadow-[#03045E]/20 flex items-center justify-center gap-2"
                >
                  <KeyRound aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>{lang === "en" ? "Enter Customer OTP & Handover" : "Geli OTP-ga & Wareeji"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-[#6B7280]">
            <Truck aria-hidden="true" className="w-[32px] h-[32px] mx-auto mb-3 opacity-30 text-[var(--icon-primary)]" />
            <h3 className="font-bold text-sm text-[#171717] mb-1">
              {lang === "en" ? "Ready for new dispatch routes" : "Diyaar u ah dalabyo cusub"}
            </h3>
            <p className="text-xs max-w-sm mx-auto">
              {lang === "en"
                ? "No route is currently assigned to your account. Contact Platform Logistics if you expected a dispatch."
                : "Hadda jid gaarsiin laguma qorin akoonkaaga. La xidhiidh maamulka gaadiidka haddii aad filaysay dalab."}
            </p>
          </div>
        )}
      </div>

      {/* OTP HANDOVER MODAL */}
      {showOtpModal && activeRoute && (
        <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#CCCBD0]">
            {handoverSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-16 h-16 bg-[#EFF4FF] text-[#34BF87] rounded-full mx-auto flex items-center justify-center">
                  <CheckCircle2 aria-hidden="true" className="w-[32px] h-[32px]" />
                </div>
                <h3 className="text-xl font-black text-[#171717]">
                  {lang === "en" ? "Handover Verified!" : "Wareejintii Waa Guulaysatay!"}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  ${activeRoute.estimatedFee.toFixed(2)} has been credited to your courier wallet.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-[#03045E] text-xs font-black uppercase tracking-wider mb-2">
                  <KeyRound aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>Doorstep Handover Verification</span>
                </div>
                <h3 className="text-lg font-black text-[#171717] mb-1">
                  {lang === "en" ? "Enter 4-Digit Customer OTP" : "Geli 4-ta God ee OTP-ga"}
                </h3>
                <p className="text-xs text-[#6B7280] mb-4">
                  Customer: <strong className="text-[#171717]">{activeRoute.customerName}</strong> • Order #{activeRoute.orderNumber}
                </p>

                {errorMsg && (
                  <div className="p-3 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 text-[#FF4747] text-xs font-bold rounded-xl flex items-center gap-2 mb-4">
                    <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleCompleteHandover} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1.5">
                      4-Digit OTP Code *
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      autoFocus
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="e.g. 4829"
                      className="w-full text-center text-3xl font-mono font-black tracking-widest py-3 rounded-xl border-2 border-[#03045E] outline-none bg-[#EFF4FF] text-[#03045E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] mb-1">
                      Recipient Name (if different from customer)
                    </label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Name of person receiving parcel"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] text-xs outline-none focus:border-[#03045E]"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowOtpModal(false)}
                      className="flex-1 py-3 bg-[#F4F5F7] hover:bg-[#CCCBD0] font-bold rounded-xl text-xs text-[#171717] transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={verifying}
                      className="flex-1 py-3 bg-[#34BF87] hover:bg-[#34BF87] font-bold rounded-xl text-xs text-white transition shadow-sm"
                    >
                      {verifying ? "Verifying..." : "Verify & Complete"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CASHOUT MODAL */}
      {showCashoutModal && (
        <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#CCCBD0]">
            <h3 className="text-lg font-black text-[#171717] mb-1">
              {lang === "en" ? "Courier Wallet Cashout" : "La Bax Lacagtaada"}
            </h3>
            <p className="text-xs text-[#6B7280] mb-4">
              Available: <strong className="text-[#03045E]">${walletBalance.toFixed(2)}</strong> (Min: ${DELIVERY_FEES.MIN_COURIER_CASHOUT})
            </p>

            {cashoutSuccess ? (
              <div role="status" className="p-4 bg-[rgba(254,151,74,0.12)] border border-[#FE974A]/30 text-[#FE974A] text-xs font-bold rounded-xl text-center">
                {cashoutSuccess}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-[#F4F5F7] rounded-xl border border-[#CCCBD0]/60 text-xs text-[#171717]">
                  Cashout processing is unavailable until a payment-provider integration is configured.
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCashoutModal(false)}
                    className="flex-1 py-2.5 bg-[#F4F5F7] hover:bg-[#CCCBD0] font-bold rounded-xl text-xs text-[#171717] transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestCashout}
                    className="flex-1 py-2.5 bg-[#03045E] hover:bg-[#020344] font-bold rounded-xl text-xs text-white transition"
                  >
                    Check Cashout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
