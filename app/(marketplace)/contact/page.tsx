"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import { AlertCircle, CheckCircle2, MapPin, Send, LoaderCircle } from "lucide-react";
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
      <div className="w-full h-80 sm:h-96 md:h-[440px] rounded-3xl bg-[#F4F5F7] dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] flex items-center justify-center animate-pulse">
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
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-black text-[#171717] dark:text-white font-sans transition-colors duration-150">
      <AuthHeader />

      <main className="flex-1 max-w-[1400px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-16 w-full">
        {/* 1. TOP INTRO SECTION (2 COLUMNS: LEFT INTRO + RIGHT 2x2 SERVICES) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Heading and intro copy */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-black text-[#171717] dark:text-white tracking-normal leading-[1.28]">
              {lang === "en"
                ? "Let us know how we can help you"
                : "Nala soo socodsii sida aan kuu caawin karno"}
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#9A9FA5] leading-[1.75]">
              {lang === "en"
                ? "Whether you are a customer tracking an order, a merchant joining the marketplace, or seeking general platform support, our dedicated team is here to assist you 24/7."
                : "Haddii aad tahay macaamiil la socda dalab, ganacsade ku soo biiraya suuqa, ama u baahan taageero guud oo madasha ah, kooxdayada heeganka ah ayaa diyaar kuu ah 24/7."}
            </p>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#9A9FA5] leading-[1.75]">
              {lang === "en"
                ? "We provide end-to-end customer support across Mogadishu and regional delivery routes, ensuring every query is resolved promptly with verified tracking and secure mobile-money protection."
                : "Waxaan bixinaa taageero macaamiil oo dhammaystiran dhammaan xarumaha Muqdisho iyo gobollada, anagoo xaqiijinayna in su'aal kasta si degdeg ah looga jawaabo dammaanadna leh."}
            </p>
          </div>

          {/* Right Column: 2x2 Structured Services Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* 01. Visit Feedback */}
            <div className="bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl p-6 space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-[#171717] dark:text-white flex items-center gap-2 leading-snug">
                <span className="text-[#03045E] dark:text-[#E1EAFF]">01.</span>
                <span>{lang === "en" ? "Visit Feedback" : "Ra'yiga Macaamiisha"}</span>
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-[1.7]">
                {lang === "en"
                  ? "Share your shopping experience, report product feedback, or suggest improvements for our storefront."
                  : "Nala wadaag khibraddaada wax-iibsiga, talooyinka tayada alaabta, ama soo jeedinta suuqa."}
              </p>
            </div>

            {/* 02. Employer Services */}
            <div className="bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl p-6 space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-[#171717] dark:text-white flex items-center gap-2 leading-snug">
                <span className="text-[#03045E] dark:text-[#E1EAFF]">02.</span>
                <span>{lang === "en" ? "Employer Services" : "Adeegyada Ganacsatada"}</span>
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-[1.7]">
                {lang === "en"
                  ? "Vendor onboarding, multi-branch merchant partnerships, and courier logistics integrations across Somalia."
                  : "Diiwaangelinta ganacsatada, laamaha badan, iyo isku xirka adeegyada gaarsiinta ee Soomaaliya."}
              </p>
            </div>

            {/* 03. Billing Inquiries */}
            <div className="bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl p-6 space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-[#171717] dark:text-white flex items-center gap-2 leading-snug">
                <span className="text-[#03045E] dark:text-[#E1EAFF]">03.</span>
                <span>{lang === "en" ? "Billing Inquiries" : "Lacag-bixinta & Xisaabaadka"}</span>
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-[1.7]">
                {lang === "en"
                  ? "Assistance with mobile money verification (EVC Plus, ZAAD, SAHAL), merchant escrow payouts, and refunds."
                  : "Caawinaad ku saabsan lacag-bixinta mobaylka (EVC Plus, ZAAD, SAHAL), bixinta dakhliga iyo lacag-celinta."}
              </p>
            </div>

            {/* 04. General Inquiries */}
            <div className="bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl p-6 space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-[#171717] dark:text-white flex items-center gap-2 leading-snug">
                <span className="text-[#03045E] dark:text-[#E1EAFF]">04.</span>
                <span>{lang === "en" ? "General Inquiries" : "Su'aalaha Guud"}</span>
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-[1.7]">
                {lang === "en"
                  ? "General platform queries, security reporting, corporate communications, and media inquiries."
                  : "Su'aalaha guud ee suuqa, warbixinnada amniga, iyo wada-shaqeynta rasmiga ah ee shirkadaha."}
              </p>
            </div>
          </div>
        </section>

        {/* 2. REAL PROFESSIONAL INTERACTIVE WORLD & REGIONAL MAP */}
        <section ref={mapSectionRef} className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white leading-snug">
              {lang === "en" ? "Anzaloti Operations & Merchant Network" : "Xarumaha & Isku-xirka Madasha Anzaloti"}
            </h2>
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
              className={`bg-white dark:bg-[#242424] border rounded-3xl p-7 sm:p-8 space-y-6 shadow-xs transition-all duration-200 group flex flex-col justify-between ${
                selectedLocation?.id === loc.id
                  ? "border-[#03045E] dark:border-[#E1EAFF] ring-2 ring-[#03045E]/20 shadow-md"
                  : "border-[#CCCBD0] dark:border-[#3D3D3D] hover:border-[#03045E]/40 hover:shadow-md"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-[#171717] dark:text-white tracking-normal leading-snug">
                    {loc.tag}
                  </h3>
                  {selectedLocation?.id === loc.id && (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EFF4FF] dark:bg-[#03045E] text-[#03045E] dark:text-[#E1EAFF]">
                      Focused on Map
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-[1.75] tracking-[0.01em]">
                  {loc.address}
                </p>
                <div className="space-y-2 text-sm text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed tracking-[0.01em] pt-1">
                  <div>
                    <strong className="text-[#171717] dark:text-white font-semibold">Phone:</strong>{" "}
                    {loc.phone}
                  </div>
                  <div>
                    <strong className="text-[#171717] dark:text-white font-semibold">Email:</strong>{" "}
                    {loc.email}
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleSelectLocation(loc)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold bg-[#03045E] hover:bg-[#020344] text-white transition shadow-xs active:scale-95"
                >
                  <MapPin aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>{lang === "en" ? "View map" : "Eeg Khariidadda"}</span>
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* 4. CONTACT FORM: DROP US A LINE (SPLIT GRID WITH SOMALI SUPPORT SPECIALIST PHOTO) */}
        <section className="bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Form Column */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <span className="text-sm font-bold text-[#03045E] dark:text-[#E1EAFF] tracking-wide block mb-1.5">
                  {lang === "en" ? "Contact form" : "Foomka Xiriirka"}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#171717] dark:text-white tracking-tight">
                  {lang === "en" ? "Drop Us a Line" : "Noo Soo Dir Fariin"}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#6B7280] mt-1.5">
                  {lang === "en"
                    ? "Your email address will not be published. Required fields are marked *"
                    : "Cinwaankaaga iimaylka lama daabici doono. Meelaha loo baahan yahay waxaa ku calaamadsan *"}
                </p>
              </div>

              {statusMessage && (
                <div
                  className={`p-4 rounded-2xl border text-sm flex items-start gap-3 ${
                    statusMessage.type === "success"
                      ? "bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] border-[#34BF87]/30 dark:border-[#34BF87]/40 text-[#34BF87]"
                      : "bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747]"
                  }`}
                  role="alert"
                >
                  {statusMessage.type === "success" ? (
                    <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle aria-hidden="true" className="w-[20px] h-[20px] shrink-0 mt-0.5" />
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
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-black text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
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
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-black text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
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
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-black text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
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
                      className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-black text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition"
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
                    className="w-full px-4 py-3.5 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-black text-[#171717] dark:text-white text-sm placeholder-[#9A9FA5] focus:outline-none focus:border-[#03045E] focus:ring-2 focus:ring-[#03045E]/20 transition resize-none"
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
                        <LoaderCircle size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-white" />
                        <span>{lang === "en" ? "Sending..." : "Dirayaa..."}</span>
                      </>
                    ) : (
                      <>
                        <Send aria-hidden="true" className="w-[16px] h-[16px]" />
                        <span>{lang === "en" ? "Send message" : "Dir fariinta"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Side: Authentic Somali Customer Care Specialist Photo */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <div className="relative w-full rounded-3xl overflow-hidden border border-[#CCCBD0] dark:border-[#242424] shadow-sm bg-white dark:bg-[#242424]">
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
