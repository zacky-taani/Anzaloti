"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  Package,
  Search,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  KeyRound,
  HelpCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

export default function OrderTrackingLookupPage() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [orderQuery, setOrderQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const query = orderQuery.trim();
    if (!query) {
      setErrorMessage(
        lang === "en"
          ? "Please enter your order number or order ID."
          : "Fadlan geli lambarka dalabkaaga."
      );
      return;
    }

    setSearching(true);
    setErrorMessage("");

    try {
      // 1. Direct match: If it's a 24-character hex ID, navigate directly
      if (/^[a-f\d]{24}$/i.test(query)) {
        router.push(`/orders/${query}`);
        return;
      }

      // 2. Otherwise query orders endpoint
      const res = await fetch(`/api/orders/${encodeURIComponent(query)}`);
      const data = await res.json();
      if (res.ok && data.success && data.order?.id) {
        router.push(`/orders/${data.order.id}`);
      } else {
        // Fallback: If not found, attempt navigation or display helpful error
        setErrorMessage(
          lang === "en"
            ? `No order found with reference "${query}". Please check your order confirmation code (e.g., ANZ-ORD-...).`
            : `Lama helin dalab wata tixraaca "${query}". Fadlan hubi lambarka dalabkaaga.`
        );
      }
    } catch {
      setErrorMessage(
        lang === "en"
          ? "Unable to query order status right now. Please try again."
          : "Ma suurtagelin in la hubiyo dalabka hadda. Fadlan mar kale isku day."
      );
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center mx-auto shadow-xs">
            <Package aria-hidden="true" className="w-[32px] h-[32px]" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#171717] tracking-tight">
            {lang === "en" ? "Track Your Order" : "Raacitaanka Dalabkaaga"}
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
            {lang === "en"
              ? "Enter your order reference code or 24-character ID to see real-time dispatch progress, assigned courier details, and delivery OTP."
              : "Geli lambarka dalabkaaga ama aqoonsigaaga si aad u aragto xaaladda xilliga dhabta ah, macluumaadka darawalka, iyo lambarka OTP-ga."}
          </p>
        </div>

        {/* Lookup Box */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-10 shadow-sm max-w-2xl mx-auto space-y-6">
          <form onSubmit={handleLookup} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-2">
                {lang === "en" ? "Order Reference Code / Order ID" : "Lambarka Dalabka / Aqoonsiga"}
              </label>
              <div className="flex items-center gap-3 bg-[#F4F5F7] px-4 py-3.5 rounded-2xl border border-[#CCCBD0] focus-within:border-[#03045E] transition">
                <Search aria-hidden="true" className="w-[20px] h-[20px] text-[var(--text-muted)] shrink-0" />
                <input
                  type="text"
                  value={orderQuery}
                  onChange={(e) => {
                    setOrderQuery(e.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="e.g. ANZ-ORD-MVWLFTOE-H48P or 6724..."
                  className="w-full bg-transparent text-sm text-[#171717] outline-none font-mono placeholder:font-sans"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-3.5 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 text-[#FF4747] text-xs font-bold rounded-xl flex items-center gap-2">
                <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button aria-label={lang === "en" ? "Track Shipment Now" : "Raadi Hadda"}
              type="submit"
              disabled={searching}
              className="w-full py-4 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 text-sm shadow-md shadow-[#03045E]/20"
            >
              {searching ? (
                <LoaderCircle size={20} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-white" />
              ) : (
                <>
                  <span>{lang === "en" ? "Track Shipment Now" : "Raadi Hadda"}</span>
                  <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-[#CCCBD0]/40 flex items-center justify-between text-xs text-[#6B7280]">
            <span>{lang === "en" ? "Need help with an existing order?" : "Caawinaad ma u baahan tahay?"}</span>
            <Link href="/contact" className="text-[#03045E] font-bold hover:underline">
              {lang === "en" ? "Contact Support" : "La Xiriir Taageerada"}
            </Link>
          </div>
        </div>

        {/* 3 Step Delivery Process Guide */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          <div className="bg-white rounded-2xl border border-[#CCCBD0]/60 p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center font-black">
              1
            </div>
            <h3 className="font-bold text-base text-[#171717]">
              {lang === "en" ? "Payment Verification" : "Xaqiijinta Lacag-bixinta"}
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Admin reviews manual pay transaction receipts against WaafiPay records and confirms within 15 minutes."
                : "Maamulka ayaa xaqiijinaya rasiidka lacag-bixinta 15 daqiiqo gudahood."}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#CCCBD0]/60 p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(52,191,135,0.12)] text-[#34BF87] flex items-center justify-center font-black">
              2
            </div>
            <h3 className="font-bold text-base text-[#171717]">
              {lang === "en" ? "Pack & Dispatch" : "Xirmo & Soo Dirid"}
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Shop staff packs your order and hands the package to the nearest assigned Anzaloti-Delivery courier."
                : "Dukaanku wuxuu xirayaa dalabkaaga isagoo u dhiibaya darawalka Anzaloti-Delivery."}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#CCCBD0]/60 p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(254,151,74,0.12)] text-[#FE974A] flex items-center justify-center font-black">
              3
            </div>
            <h3 className="font-bold text-base text-[#171717]">
              {lang === "en" ? "4-Digit Doorstep OTP" : "4-God OTP Albaabka"}
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {lang === "en"
                ? "Provide your confidential 4-digit code to the courier at your doorstep to safely confirm package handover."
                : "Sii darawalka koodhkaaga 4-god ah marka uu albaabka yimaado si aad u hesho xirmadaada."}
            </p>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
