"use client";

import { useState, useEffect } from "react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  Headphones,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Phone,
  ShieldAlert,
} from "lucide-react";

export default function ContactPage() {
  const [lang, setLang] = useState<"en" | "so">("en");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+252 ");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("anzaloti_lang");
      if (savedLang === "so" || savedLang === "en") setLang(savedLang);
    } catch {}
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName("");
      setPhone("+252 ");
      setSubject("");
      setMessage("");
      setTimeout(() => setSubmitted(false), 4000);
    }, 600);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-12">
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] text-[#2F4EFF] flex items-center justify-center mx-auto shadow-xs">
            <Headphones className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#171717] tracking-tight">
            {lang === "en" ? "24/7 Support Center & Inquiries" : "Xarunta Taageerada & Xiriirka"}
          </h1>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            {lang === "en"
              ? "We are here to assist with order status, payments, dispute mediation, and vendor onboarding inquiries."
              : "Waxaan diyaar u nahay inaan kaa caawino xaaladda dalabka, lacag-bixinta, dhibaatooyinka, iyo diiwaangelinta."}
          </p>
        </div>

        {/* 2-Column Grid: Contact Details & Message Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2F4EFF] flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">
                    {lang === "en" ? "Toll-Free Hotline" : "Khadka Tooska ah"}
                  </span>
                  <span className="text-xl font-black text-[#171717]">1900 - 888</span>
                  <span className="text-xs text-[#34BF87] block font-semibold">
                    {lang === "en" ? "Available 24/7 round the clock" : "Furan 24 saac maalin kasta"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#34BF87] flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">
                    {lang === "en" ? "Support Email" : "Iimaylka Taageerada"}
                  </span>
                  <span className="text-base font-bold text-[#171717]">support@anzaloti.com</span>
                  <span className="text-xs text-[#6B7280] block">
                    {lang === "en" ? "Response within 2 hours" : "Jawaab 2 saac gudahood"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#FE974A] flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block">
                    {lang === "en" ? "Platform Operations Office" : "Xafiiska Hawlgalka"}
                  </span>
                  <span className="text-sm font-bold text-[#171717]">
                    Taleex District, Airport Road, Mogadishu
                  </span>
                  <span className="text-xs text-[#6B7280] block">
                    {lang === "en" ? "Mon – Sun: 7:00 AM – 11:00 PM" : "Isniin – Axad: 7:00 subaxnimo – 11:00 habeenkimo"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Message Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#CCCBD0]/60 p-8 sm:p-10 shadow-xs space-y-6">
            <h2 className="text-xl font-bold text-[#171717]">
              {lang === "en" ? "Send us a direct message" : "Noo soo dir fariin toos ah"}
            </h2>

            {submitted && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-[#34BF87] text-xs font-bold rounded-2xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  {lang === "en"
                    ? "Thank you! Your inquiry has been submitted. Our support team will call or message you shortly."
                    : "Waad mahadsan tahay! Fariintaadii waa la gudbiyay. Kooxdayada taageeradu waxay kula soo xiriirayaan dhowaan."}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-2">
                    {lang === "en" ? "Full Name" : "Magacaaga Buuxa"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Zacky Taani"
                    className="w-full bg-[#F4F5F7] px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm text-[#171717] outline-none focus:border-[#2F4EFF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-2">
                    {lang === "en" ? "Somali Phone Number" : "Lambarka Taleefanka"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+252 61..."
                    className="w-full bg-[#F4F5F7] px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm text-[#171717] outline-none focus:border-[#2F4EFF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-2">
                  {lang === "en" ? "Subject / Topic" : "Ujeeddada Fariinta"}
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={
                    lang === "en"
                      ? "e.g. Order Tracking Inquiry or Merchant Partnership"
                      : "Tusaale: Raadinta Dalabka ama Iskaashiga Dukaanka"
                  }
                  className="w-full bg-[#F4F5F7] px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm text-[#171717] outline-none focus:border-[#2F4EFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-2">
                  {lang === "en" ? "Your Message" : "Fariintaada"}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    lang === "en"
                      ? "Write details about your request, order number if applicable..."
                      : "Qor faahfaahinta codsigaaga..."
                  }
                  className="w-full bg-[#F4F5F7] px-4 py-3 rounded-xl border border-[#CCCBD0] text-sm text-[#171717] outline-none focus:border-[#2F4EFF]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#2F4EFF] hover:bg-[#253ecb] text-white font-bold rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-md shadow-[#2F4EFF]/20"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{lang === "en" ? "Submit Inquiry" : "Dir Fariinta"}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
