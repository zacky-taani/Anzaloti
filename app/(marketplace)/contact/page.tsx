"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  CONTACT_LOCATIONS,
  ContactLocation,
} from "@/lib/contact-locations";

// Dynamically import interactive Leaflet map to ensure 100% client-side rendering
const ContactInteractiveMap = dynamic(
  () => import("@/components/marketplace/ContactInteractiveMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 sm:h-96 md:h-[440px] rounded-3xl bg-[#F4F5F7] dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] flex items-center justify-center animate-pulse">
        <span className="text-sm font-semibold text-[#6B7280]">
          Loading live interactive map...
        </span>
      </div>
    ),
  }
);

export default function ContactPage() {
  const lang = useLanguageStore((state) => state.lang);
  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<ContactLocation | null>(null);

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

  const handleSelectLocation = (loc: ContactLocation) => {
    setSelectedLocation(loc);
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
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
          text:
            data.error ||
            (lang === "en"
              ? "Failed to send message. Please check the fields and try again."
              : "Fariinta lama diri karin. Fadlan hubi xogta oo isku day mar kale."),
        });
      } else {
        setStatusMessage({
          type: "success",
          text:
            data.message ||
            (lang === "en"
              ? "Thank you! Your message has been sent successfully."
              : "Mahadsanid! Fariintaada si guul leh ayaa loo diray."),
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
        text:
          lang === "en"
            ? "Network error. Please verify your connection and try again."
            : "Khalad dhanka xiriirka ah. Fadlan hubi internetkaaga oo isku day mar kale.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAF8] dark:bg-[#121212] text-[#171717] dark:text-[#E0E0E0] font-sans transition-colors duration-150">
      <AuthHeader />

      <main className="flex-1 max-w-[1400px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-16 w-full">
        {/* 1. TOP INTRO SECTION (2 COLUMNS: LEFT INTRO + RIGHT 2x2 SERVICES) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Heading and intro copy */}
          <div className="lg:col-span-5 space-y-4">
            <span className="text-sm font-bold text-[#03045E] dark:text-[#7090FF] tracking-wide block">
              {lang === "en" ? "How can help you ?" : "Sideen kuu caawin karnaa?"}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#171717] dark:text-white tracking-tight leading-[1.18]">
              {lang === "en"
                ? "Let us know how we can help you"
                : "Nala soo socodsii sida aan kuu caawin karno"}
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
              {lang === "en"
                ? "Whether you are a customer tracking an order, a merchant joining the marketplace, or seeking general platform support, our dedicated team is here to assist you 24/7."
                : "Haddii aad tahay macaamiil la socda dalab, ganacsade ku soo biiraya suuqa, ama u baahan taageero guud oo madasha ah, kooxdayada heeganka ah ayaa diyaar kuu ah 24/7."}
            </p>
            <p className="text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
              {lang === "en"
                ? "We provide end-to-end customer support across Mogadishu and regional delivery routes, ensuring every query is resolved promptly with verified tracking and secure mobile-money protection."
                : "Waxaan bixinaa taageero macaamiil oo dhammaystiran dhammaan xarumaha Muqdisho iyo gobollada, anagoo xaqiijinayna in su'aal kasta si degdeg ah looga jawaabo dammaanadna leh."}
            </p>
          </div>

          {/* Right Column: 2x2 Services Grid (Matching Reference Design) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
            {/* 01. Visit Feedback */}
            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#171717] dark:text-white flex items-center gap-1.5">
                <span className="text-[#03045E] dark:text-[#7090FF]">01.</span>
                <span>{lang === "en" ? "Visit Feedback" : "Ra'yiga Macaamiisha"}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "Share your shopping experience, report product feedback, or suggest improvements for our storefront."
                  : "Nala wadaag khibraddaada wax-iibsiga, talooyinka tayada alaabta, ama soo jeedinta suuqa."}
              </p>
            </div>

            {/* 02. Employer Services */}
            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#171717] dark:text-white flex items-center gap-1.5">
                <span className="text-[#03045E] dark:text-[#7090FF]">02.</span>
                <span>{lang === "en" ? "Employer Services" : "Adeegyada Ganacsatada"}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "Vendor onboarding, multi-branch merchant partnerships, and courier logistics integrations across Somalia."
                  : "Diiwaangelinta ganacsatada, laamaha badan, iyo isku xirka adeegyada gaarsiinta ee Soomaaliya."}
              </p>
            </div>

            {/* 03. Billing Inquiries */}
            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#171717] dark:text-white flex items-center gap-1.5">
                <span className="text-[#03045E] dark:text-[#7090FF]">03.</span>
                <span>{lang === "en" ? "Billing Inquiries" : "Lacag-bixinta & Xisaabaadka"}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "Assistance with mobile money verification (EVC Plus, ZAAD, SAHAL), merchant escrow payouts, and refunds."
                  : "Caawinaad ku saabsan lacag-bixinta mobaylka (EVC Plus, ZAAD, SAHAL), bixinta dakhliga iyo lacag-celinta."}
              </p>
            </div>

            {/* 04. General Inquiries */}
            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#171717] dark:text-white flex items-center gap-1.5">
                <span className="text-[#03045E] dark:text-[#7090FF]">04.</span>
                <span>{lang === "en" ? "General Inquiries" : "Su'aalaha Guud"}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                {lang === "en"
                  ? "General platform queries, security reporting, corporate communications, and media inquiries."
                  : "Su'aalaha guud ee suuqa, warbixinnada amniga, iyo wada-shaqeynta rasmiga ah ee shirkadaha."}
              </p>
            </div>
          </div>
        </section>

        {/* 2. REAL PROFESSIONAL INTERACTIVE WORLD & REGIONAL MAP */}
        <section ref={mapSectionRef} className="space-y-4 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[#03045E] dark:text-[#7090FF] uppercase tracking-wider block">
                {lang === "en" ? "Live Interactive Geographic Coverage" : "Khariidadda Is-dhexgalka Tooska ah"}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#171717] dark:text-white">
                {lang === "en" ? "Anzaloti Operations & Merchant Network" : "Xarumaha & Isku-xirka Madasha Anzaloti"}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#A0A0A0]">
              <span className="w-2 h-2 rounded-full bg-[#03045E] dark:bg-[#7090FF] animate-ping" />
              <span>{lang === "en" ? "Real-time Hubs Active" : "Xarumaha Diyaarka ah"}</span>
            </div>
          </div>

          <ContactInteractiveMap
            selectedLocation={selectedLocation}
            onResetLocation={() => setSelectedLocation(null)}
          />
        </section>

        {/* 3. THREE SUPPORT HUBS CARDS (OFFICE, STUDIO, SHOP) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {CONTACT_LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className={`bg-white dark:bg-[#1A1A1A] border rounded-3xl p-7 sm:p-8 space-y-4 shadow-xs transition-all duration-200 group flex flex-col justify-between ${
                selectedLocation?.id === loc.id
                  ? "border-[#03045E] dark:border-[#7090FF] ring-2 ring-[#03045E]/20 shadow-md"
                  : "border-[#ECECEC] dark:border-[#2C2C2E] hover:border-[#03045E]/40 hover:shadow-md"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-[#171717] dark:text-white">
                    {loc.tag}
                  </h3>
                  {selectedLocation?.id === loc.id && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFF4FF] dark:bg-[#1E2540] text-[#03045E] dark:text-[#7090FF]">
                      Focused on Map
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A0A0A0] leading-relaxed">
                  {loc.address}
                  <span className="block mt-2">
                    <strong className="text-[#171717] dark:text-white font-semibold">Phone:</strong> {loc.phone}
                  </span>
                  <span>
                    <strong className="text-[#171717] dark:text-white font-semibold">Email:</strong> {loc.email}
                  </span>
                </p>
              </div>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => handleSelectLocation(loc)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-xs active:scale-95 ${
                    selectedLocation?.id === loc.id
                      ? "bg-[#03045E] text-white"
                      : "bg-[#03045E] hover:bg-[#020344] text-white"
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{lang === "en" ? "View map" : "Eeg Khariidadda"}</span>
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* 4. CONTACT FORM: DROP US A LINE (SPLIT GRID WITH SOMALI SUPPORT SPECIALIST PHOTO) */}
        <section className="bg-white dark:bg-[#1A1A1A] border border-[#ECECEC] dark:border-[#2C2C2E] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Form Column */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <span className="text-sm font-bold text-[#03045E] dark:text-[#7090FF] tracking-wide block mb-1.5">
                  {lang === "en" ? "Contact form" : "Foomka Xiriirka"}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#171717] dark:text-white tracking-tight">
                  {lang === "en" ? "Drop Us a Line" : "Noo Soo Dir Fariin"}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#A0A0A0] mt-1.5">
                  {lang === "en"
                    ? "Your email address will not be published. Required fields are marked *"
                    : "Cinwaankaaga iimaylka lama daabici doono. Meelaha loo baahan yahay waxaa ku calaamadsan *"}
                </p>
              </div>

              {statusMessage && (
                <div
                  className={`p-4 rounded-2xl border text-sm flex items-start gap-3 ${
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

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 2x2 Input Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Your Name */}
                  <div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder={lang === "en" ? "Your Name *" : "Magacaaga *"}
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
                    />
                  </div>

                  {/* Your Email */}
                  <div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder={lang === "en" ? "Your Email *" : "Iimaylkaaga *"}
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
                    />
                  </div>

                  {/* Your Phone */}
                  <div>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={lang === "en" ? "Your Phone" : "Teleefankaaga"}
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
                    />
                  </div>

                  {/* Subject */}
                  <div>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder={lang === "en" ? "Subject" : "Mowduuca"}
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
                    />
                  </div>
                </div>

                {/* Message Textarea */}
                <div>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    placeholder={lang === "en" ? "Message *" : "Fariinta *"}
                    className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#2C2C2E] bg-white dark:bg-[#121212] text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto px-9 py-4 rounded-xl bg-[#03045E] hover:bg-[#020344] text-white font-bold text-sm shadow-md shadow-[#03045E]/20 transition flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.99]"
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
            </div>

            {/* Right Side: Authentic Somali Customer Care Specialist Photo */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <div className="relative w-full rounded-3xl overflow-hidden border border-[#ECECEC] dark:border-[#2C2C2E] shadow-sm bg-white dark:bg-[#1A1A1A]">
                <Image
                  src="/contact-support.jpg"
                  alt="Anzaloti Dedicated Customer Care Specialist"
                  width={600}
                  height={550}
                  className="w-full h-[400px] sm:h-[460px] object-cover rounded-3xl"
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <AuthFooter />
    </div>
  );
}
