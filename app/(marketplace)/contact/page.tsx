"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  Home,
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Building,
} from "lucide-react";

export default function ContactPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setStatusMessage({
          type: "error",
          text: data.error || "Failed to send message. Please check the fields and try again.",
        });
      } else {
        setStatusMessage({
          type: "success",
          text: data.message || "Thank you! Your message has been sent successfully.",
        });
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error. Please verify your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAF8] dark:bg-[#121212] text-[#171717] dark:text-[#E0E0E0] font-sans transition-colors duration-150">
      <AuthHeader />

      {/* 1. BREADCRUMB */}
      <div className="border-b border-[#ECECEC] dark:border-[#2C2C2E] bg-white dark:bg-[#1A1A1A] py-3.5 px-4 sm:px-8">
        <div className="max-w-[1400px] mx-auto flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#A0A0A0]">
          <Link
            href="/"
            className="flex items-center gap-1.5 hover:text-[#03045E] transition text-[#171717] dark:text-white font-medium"
          >
            <Home className="w-3.5 h-3.5 text-[#34BF87]" />
            <span>{lang === "en" ? "Home" : "Hoyga"}</span>
          </Link>
          <ChevronRight className="w-3 h-3 text-[#CCCBD0]" />
          <span>{lang === "en" ? "Pages" : "Bogagga"}</span>
          <ChevronRight className="w-3 h-3 text-[#CCCBD0]" />
          <span className="text-[#34BF87] font-semibold">
            {lang === "en" ? "Contact" : "Xiriir"}
          </span>
        </div>
      </div>

      <main className="flex-1 max-w-[1400px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-16 w-full">
        {/* 2. INTRO SECTION & 4 NUMBERED CARDS */}
        <section className="space-y-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold text-[#34BF87] tracking-wider uppercase block mb-2">
              {lang === "en" ? "How can help you ?" : "Sideen kuu caawin karnaa?"}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#171717] dark:text-white tracking-tight leading-tight">
              {lang === "en"
                ? "Let us know how we can help you"
                : "Nala soo socodsii sida aan kuu caawin karno"}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
              {lang === "en"
                ? "Whether you are a customer tracking an order, a merchant joining the marketplace, or seeking general platform support, our dedicated team is here to assist you 24/7."
                : "Haddii aad tahay macaamiil raadinaya dalab, ganacsade ku soo biiraya suuqa, ama u baahan taageero guud, kooxdayada ayaa diyaar kuu ah 24/7."}
            </p>
          </div>

          {/* 4 Numbered Cards matching contact.jpg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-2xl shadow-xs hover:border-[#34BF87] transition group">
              <span className="text-sm font-bold text-[#34BF87] block mb-2">01. {lang === "en" ? "Visit Feedback" : "Ra'yiga Macaamiisha"}</span>
              <p className="text-xs text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "Share your shopping experience, report product feedback, or suggest improvements for our storefront."
                  : "Nala wadaag khibraddaada wax-iibsiga, talooyinka alaabta, ama soo jeedinta suuqa."}
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-2xl shadow-xs hover:border-[#03045E] transition group">
              <span className="text-sm font-bold text-[#03045E] block mb-2">02. {lang === "en" ? "Employer Services" : "Ganacsatada & Shaqaalaha"}</span>
              <p className="text-xs text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "Vendor onboarding, multi-branch merchant partnerships, and courier logistics integrations across Somalia."
                  : "Diiwaangelinta ganacsatada, laamaha badan, iyo isku xirka adeegyada gaarsiinta ee Soomaaliya."}
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-2xl shadow-xs hover:border-[#FE974A] transition group">
              <span className="text-sm font-bold text-[#FE974A] block mb-2">03. {lang === "en" ? "Billing Inquiries" : "Lacag-bixinta & Xisaabaadka"}</span>
              <p className="text-xs text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "Assistance with mobile money verification (EVC Plus, Premier Wallet), escrow payouts, and refunds."
                  : "Caawinaad ku saabsan xaqiijinta lacag-bixinta (EVC Plus, Premier Wallet), lacag celinta iyo dakhliga."}
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-2xl shadow-xs hover:border-[#34BF87] transition group">
              <span className="text-sm font-bold text-[#34BF87] block mb-2">04. {lang === "en" ? "General Inquiries" : "Su'aalaha Guud"}</span>
              <p className="text-xs text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "General platform queries, security reporting, media relations, and corporate communications."
                  : "Su'aalaha guud ee suuqa, warbixinnada amniga, iyo wada-shaqeynta shirkadaha."}
              </p>
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE REGIONAL DISPATCH CANVAS */}
        <section className="bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-3xl p-6 sm:p-8 shadow-xs overflow-hidden relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold text-[#03045E] uppercase tracking-wider block">
                {lang === "en" ? "Dispatch & Hub Coverage" : "Xarumaha & Degaamada"}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#171717] dark:text-white mt-1">
                {lang === "en" ? "Nationwide Logistics Network" : "Isku-xirka Gaarsiinta Qaranka"}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#34BF87] bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <span className="w-2 h-2 rounded-full bg-[#34BF87] animate-pulse" />
              <span>{lang === "en" ? "3 Operational Hubs Active" : "3 Xarun oo Furan"}</span>
            </div>
          </div>

          {/* Visual Regional Grid Map Representation */}
          <div className="w-full h-64 sm:h-80 rounded-2xl bg-gradient-to-br from-[#EFF4FF] via-white to-[#E1EAFF] dark:from-[#1E2333] dark:via-[#161820] dark:to-[#1a223a] border border-[#E1EAFF] dark:border-[#2C2C2E] relative flex items-center justify-center p-4 overflow-hidden">
            {/* Hub 1: Central Operations */}
            <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-[#03045E] text-white flex items-center justify-center shadow-lg shadow-[#03045E]/30 ring-4 ring-white dark:ring-[#161820] transition-transform group-hover:scale-110">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="mt-2 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-lg px-2.5 py-1 shadow-md text-center">
                <span className="text-[11px] font-black text-[#171717] dark:text-white block">Main Support Hub</span>
                <span className="text-[9px] text-[#34BF87] font-bold">24/7 Active Operations</span>
              </div>
            </div>

            {/* Hub 2: Regional Logistics */}
            <div className="absolute top-1/4 right-1/4 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer">
              <div className="w-9 h-9 rounded-full bg-[#34BF87] text-white flex items-center justify-center shadow-lg shadow-[#34BF87]/30 ring-4 ring-white dark:ring-[#161820] transition-transform group-hover:scale-110">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="mt-2 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-lg px-2.5 py-1 shadow-md text-center">
                <span className="text-[11px] font-black text-[#171717] dark:text-white block">Regional Fleet</span>
                <span className="text-[9px] text-[#6B7280] dark:text-[#A0A0A0]">Active Dispatch</span>
              </div>
            </div>

            {/* Hub 3: Merchant Desk */}
            <div className="absolute bottom-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-[#FE974A] text-white flex items-center justify-center shadow-lg shadow-[#FE974A]/30 ring-4 ring-white dark:ring-[#161820] transition-transform group-hover:scale-110">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="mt-2 bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-lg px-2.5 py-1 shadow-md text-center">
                <span className="text-[11px] font-black text-[#171717] dark:text-white block">Merchant Support</span>
                <span className="text-[9px] text-[#6B7280] dark:text-[#A0A0A0]">Onboarding Queue</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. THREE SUPPORT HUBS CARDS matching contact.jpg */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Office */}
          <div className="bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-3xl p-7 space-y-4 shadow-xs">
            <span className="text-xs font-black text-[#34BF87] uppercase tracking-wider block">
              Office
            </span>
            <h3 className="text-lg font-black text-[#171717] dark:text-white">
              Customer Support Center
            </h3>
            <div className="text-xs text-[#6B7280] dark:text-[#A0A0A0] space-y-2 leading-relaxed">
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#03045E] shrink-0 mt-0.5" />
                <span>24/7 Doorstep Order Assistance & Live Tracking</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#03045E] shrink-0" />
                <span>+ 1800 900 (Toll Free Hotline)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#03045E] shrink-0" />
                <span>support@anzaloti.com</span>
              </p>
            </div>
            <div className="pt-2">
              <a
                href="mailto:support@anzaloti.com"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{lang === "en" ? "Contact Support" : "La Xiriir"}</span>
              </a>
            </div>
          </div>

          {/* Card 2: Studio */}
          <div className="bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-3xl p-7 space-y-4 shadow-xs">
            <span className="text-xs font-black text-[#03045E] uppercase tracking-wider block">
              Studio
            </span>
            <h3 className="text-lg font-black text-[#171717] dark:text-white">
              Merchant & Vendor Operations
            </h3>
            <div className="text-xs text-[#6B7280] dark:text-[#A0A0A0] space-y-2 leading-relaxed">
              <p className="flex items-start gap-2">
                <Building className="w-4 h-4 text-[#34BF87] shrink-0 mt-0.5" />
                <span>Vendor Onboarding, Multi-Branch Catalog & KYC</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#34BF87] shrink-0" />
                <span>+ 1800 900 (Merchant Desk)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#34BF87] shrink-0" />
                <span>support@anzaloti.com</span>
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/register/vendor"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition"
              >
                <Building className="w-3.5 h-3.5" />
                <span>{lang === "en" ? "Vendor Hub" : "Diiwaangeli Dukaan"}</span>
              </Link>
            </div>
          </div>

          {/* Card 3: Shop */}
          <div className="bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-3xl p-7 space-y-4 shadow-xs">
            <span className="text-xs font-black text-[#FE974A] uppercase tracking-wider block">
              Shop
            </span>
            <h3 className="text-lg font-black text-[#171717] dark:text-white">
              Anzaloti-Delivery Logistics
            </h3>
            <div className="text-xs text-[#6B7280] dark:text-[#A0A0A0] space-y-2 leading-relaxed">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FE974A] shrink-0 mt-0.5" />
                <span>Fleet Dispatch, Doorstep OTP Handover & Tracking</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FE974A] shrink-0" />
                <span>+ 1800 900 (Dispatch Center)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FE974A] shrink-0" />
                <span>support@anzaloti.com</span>
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/courier-application"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FE974A] text-white text-xs font-bold hover:bg-[#e0833b] transition"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{lang === "en" ? "Courier Portal" : "Gaarsiinta"}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 5. CONTACT FORM: DROP US A LINE matching contact.jpg */}
        <section className="bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-3xl p-6 sm:p-10 shadow-xs">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-bold text-[#34BF87] uppercase tracking-wider block mb-1">
              {lang === "en" ? "Contact form" : "Foomka Xiriirka"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
              {lang === "en" ? "Drop Us a Line" : "Noo Soo Dir Fariin"}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A0A0A0] mt-1">
              {lang === "en"
                ? "Your email address will not be published. Required fields are marked *"
                : "Cinwaankaaga iimaylka lama daabici doono. Meelaha loo baahan yahay waxaa ku calaamadsan *"}
            </p>
          </div>

          {statusMessage && (
            <div
              className={`mb-6 p-4 rounded-2xl border text-sm flex items-start gap-3 ${
                statusMessage.type === "success"
                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-[#34BF87]"
                  : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-[#FF4747]"
              }`}
              role="alert"
            >
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="font-semibold">{statusMessage.text}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: First Name, Email, Phone, Subject */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white mb-1.5">
                  {lang === "en" ? "Full Name *" : "Magacaaga Buuxa *"}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder={lang === "en" ? "Enter your name" : "Geli magacaaga"}
                  className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm focus:outline-none focus:border-[#03045E] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white mb-1.5">
                  {lang === "en" ? "Your Email *" : "Iimaylkaaga *"}
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder={lang === "en" ? "Enter your email" : "Geli iimaylkaaga"}
                  className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm focus:outline-none focus:border-[#03045E] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white mb-1.5">
                  {lang === "en" ? "Your Phone" : "Teleefankaaga"}
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+252 61 500 0000"
                  className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm focus:outline-none focus:border-[#03045E] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white mb-1.5">
                  {lang === "en" ? "Subject" : "Mowduuca"}
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder={lang === "en" ? "How can we help?" : "Sideen kuu caawin karnaa?"}
                  className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm focus:outline-none focus:border-[#03045E] transition"
                />
              </div>
            </div>

            {/* Right Column: Message & Submit */}
            <div className="flex flex-col justify-between space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white mb-1.5">
                  {lang === "en" ? "Message *" : "Fariinta *" }
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={8}
                  placeholder={
                    lang === "en"
                      ? "Write your detailed inquiry or feedback here..."
                      : "Ku qor faahfaahinta fariintaada ama taladaada halkan..."
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm focus:outline-none focus:border-[#03045E] transition resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto self-start px-8 py-3.5 rounded-xl bg-[#03045E] text-white font-bold text-sm shadow-md shadow-[#03045E]/20 hover:bg-[#020344] transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{lang === "en" ? "Sending..." : "Dirayaa..."}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{lang === "en" ? "Send message" : "Dir fariinta"}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </main>

      <AuthFooter />
    </div>
  );
}
