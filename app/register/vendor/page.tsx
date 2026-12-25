"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";
import {
  Store,
  UserRound,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Check,
} from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { ShopPlan } from "@/types";
import { useLanguageStore } from "@/lib/i18n";

interface UploadedDoc {
  documentType: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export default function VendorRegisterPage() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);

  // Wizard Step: 1 = Owner Info, 2 = Shop & Plan, 3 = KYC Docs, 4 = Review & Submit
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [shopName, setShopName] = useState("");
  const [description, setDescription] = useState("");
  const [plan, setPlan] = useState<ShopPlan>(ShopPlan.Starter);

  const [documents, setDocuments] = useState<UploadedDoc[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    getSession()
      .then((session) => {
        const signedInEmail = session?.user?.email?.trim().toLowerCase();
        setAccountEmail(signedInEmail || null);
        if (signedInEmail) setEmail(signedInEmail);
        if (session?.user?.name) setName(session.user.name);
      })
      .catch((error) => {
        console.error("[Vendor Application Session Error]", error);
      })
      .finally(() => {
        setIsCheckingSession(false);
      });
  }, []);

  // Document Upload Handler
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    docType: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!accountEmail) {
      setUploadError(
        lang === "en"
          ? "Please sign in before uploading documents."
          : "Fadlan marka hore gal koontadaada ka hor inta aadan soo gelin dukumentiyada."
      );
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", docType);

    try {
      const res = await fetch("/api/uploads/kyc", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setUploadError(
          data.error ||
            (lang === "en" ? "Failed to upload file" : "Soo gelinta faylka way fashilantay")
        );
        setIsUploading(false);
        return;
      }

      setDocuments((prev) => [
        ...prev.filter((d) => d.documentType !== docType),
        {
          documentType: docType,
          fileUrl: data.fileUrl,
          fileName: data.fileName || file.name,
          fileSize: file.size,
          mimeType: file.type,
        },
      ]);
    } catch {
      setUploadError(
        lang === "en"
          ? "Network error during file upload. Please try again."
          : "Khalad xagga xiriirka ah intii faylka la soo gelinayay. Fadlan mar kale isku day."
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Final Submit Handler
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const session = await getSession();
      if (!session?.user?.id || !session.user.email) {
        setSubmitError(
          lang === "en"
            ? "Please sign in or create an account before submitting a vendor application."
            : "Fadlan gal ama sameyso koonto ka hor inta aadan gudbin codsiga ganacsadaha."
        );
        setIsSubmitting(false);
        return;
      }
      if (session.user.email.trim().toLowerCase() !== email.trim().toLowerCase()) {
        setSubmitError(
          lang === "en"
            ? "The application email must match your signed-in account."
            : "Iimaylka codsiga waa inuu la mid yahay kan aad koontada ku gashay."
        );
        setIsSubmitting(false);
        return;
      }

      const res = await fetch("/api/vendor/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          shopName,
          description,
          plan,
          documents,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setSubmitError(
          data.error ||
            (lang === "en" ? "Submission failed. Please try again." : "Gudbintu way fashilantay. Fadlan mar kale isku day.")
        );
        setIsSubmitting(false);
        return;
      }

      setIsSuccess(true);
    } catch {
      setSubmitError(
        lang === "en"
          ? "Network error during submission. Please try again."
          : "Khalad xagga xiriirka ah intii la gudbinayay. Fadlan mar kale isku day."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-black text-[#171717] dark:text-white font-sans transition-colors duration-150">
      <AuthHeader />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
        {/* Wizard Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF4FF] dark:bg-[#03045E]/15 text-[#03045E] text-xs font-bold mb-3 border border-[#E1EAFF] dark:border-[#3D3D3D]">
            <Store aria-hidden="true" className="w-[16px] h-[16px]" />
            <span>{lang === "en" ? "Merchant Onboarding" : "Ku Biir Ganacsatada"}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#171717] dark:text-white tracking-tight">
            {lang === "en" ? "Open Your Anzaloti Store" : "Fur Dukaankaaga Anzaloti"}
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-2 max-w-lg mx-auto">
            {lang === "en"
              ? "Join Somalia's leading multi-vendor marketplace. Manage catalog, branches, and guaranteed fleet delivery in one place."
              : "Ku biir suuqa ugu weyn Soomaaliya. Ku maamul alaabtaada, laamahaaga, iyo bixinta degdegga ah hal meel."}
          </p>

          {/* Sign In Notification if visitor is guest */}
          {!isCheckingSession && !accountEmail && (
            <div className="mt-6 p-4 rounded-2xl bg-[#EFF4FF] dark:bg-[#03045E]/15 border border-[#E1EAFF] dark:border-[#3D3D3D] flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3">
                <AlertCircle aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)] shrink-0" />
                <span className="text-xs text-[#171717] dark:text-white font-semibold">
                  {lang === "en"
                    ? "You must sign in with your customer account before uploading KYC documents and submitting."
                    : "Waxaad u baahan tahay inaad gasho akoonkaaga si aad u gudbiso codsiga dukaanka."}
                </span>
              </div>
              <Link
                href="/login?callbackUrl=/register/vendor"
                className="px-5 py-2.5 bg-[#03045E] text-white text-xs font-bold rounded-xl whitespace-nowrap hover:bg-[#020344] transition shadow-sm"
              >
                {lang === "en" ? "Sign In" : "Gal Hadda"}
              </Link>
            </div>
          )}

          {/* Stepper Steps */}
          <div className="flex items-center justify-between max-w-xl mx-auto mt-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-[#CCCBD0] dark:bg-[#3D3D3D] -translate-y-1/2 -z-0" />
            {[
              { num: 1, title: lang === "en" ? "Owner" : "Mulkiilaha" },
              { num: 2, title: lang === "en" ? "Shop & Plan" : "Dukaanka & Qorshaha" },
              { num: 3, title: lang === "en" ? "KYC Docs" : "Dukumentiyada" },
              { num: 4, title: lang === "en" ? "Review" : "Dib U Eegis" },
            ].map((s) => (
              <div key={s.num} className="flex flex-col items-center relative z-10 bg-[#F4F5F7] dark:bg-black px-2">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    step === s.num
                      ? "bg-[#03045E] text-white ring-4 ring-[#03045E]/20"
                      : step > s.num
                      ? "bg-[#34BF87] text-white"
                      : "bg-white dark:bg-[#242424] text-[#6B7280] dark:text-[#9A9FA5] border border-[#CCCBD0] dark:border-[#3D3D3D]"
                  }`}
                >
                  {step > s.num ? <Check aria-hidden="true" className="w-[16px] h-[16px]" /> : s.num}
                </div>
                <span className="text-[11px] font-bold mt-1 text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider hidden sm:inline">
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Wizard Content Card */}
        <div className="bg-white dark:bg-[#242424] rounded-[24px] border border-[#CCCBD0] dark:border-[#3D3D3D] p-6 sm:p-10 shadow-sm">
          {isSuccess ? (
            /* Success Confirmation */
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-[#34BF87]/15 text-[#34BF87] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 aria-hidden="true" className="w-[32px] h-[32px]" />
              </div>
              <h2 className="text-2xl font-black text-[#171717] dark:text-white">
                {lang === "en" ? "Application Submitted!" : "Codsigaagu wuu Gudbay!"}
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] max-w-md mx-auto mt-2 leading-relaxed">
                {lang === "en" ? (
                  <>
                    Thank you, <strong>{name}</strong>. Your shop application for <strong>{shopName}</strong> has been received and is being reviewed by the platform team (within 24–48 hours).
                  </>
                ) : (
                  <>
                    Mahadsanid, <strong>{name}</strong>. Codsiga dukaankaaga <strong>{shopName}</strong> waa la helay waxaana dib u eegaya kooxda maamulka (24–48 saacadood gudahood).
                  </>
                )}
              </p>
              <div className="mt-8 flex items-center justify-center gap-4">
                <Link
                  href="/login"
                  className="bg-[#03045E] hover:bg-[#020344] transition text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm"
                >
                  {lang === "en" ? "Go to Login" : "Gal Bogga"}
                </Link>
                <Link
                  href="/"
                  className="bg-[#F4F5F7] dark:bg-[#1E1E1E] hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] transition text-[#171717] dark:text-white px-8 py-3.5 rounded-xl font-bold text-sm border border-[#CCCBD0] dark:border-[#3D3D3D]"
                >
                  {lang === "en" ? "Home" : "Bogga Hore"}
                </Link>
              </div>
            </div>
          ) : (
            <div>
              {/* Step 1: Owner Information */}
              {step === 1 && (
                <div className="space-y-5">
                  <h3 className="text-xl font-bold text-[#171717] dark:text-white">
                    {lang === "en" ? "Step 1: Owner Information & Contact" : "Tallaabada 1: Xogta Mulkiilaha & Xiriirka"}
                  </h3>
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
                      {lang === "en" ? "Full Legal Name *" : "Magacaaga Rasmiga ah ee Buuxa *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === "en" ? "e.g. Maxamed Cali Nuur" : "tusaale: Maxamed Cali Nuur"}
                      className="w-full h-12 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl px-4 text-sm text-[#171717] dark:text-white outline-none focus:border-[#03045E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
                      {lang === "en" ? "Email Address *" : "Cinwaanka Iimaylka *"}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. vendor@somaliabusiness.so"
                      className="w-full h-12 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl px-4 text-sm text-[#171717] dark:text-white outline-none focus:border-[#03045E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
                      {lang === "en"
                        ? "Somali Mobile Phone (for OTP & Orders) *"
                        : "Teleefanka Gacanta ee Soomaaliya (OTP & Dalabaadka) *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +252 61 500 0000"
                      className="w-full h-12 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl px-4 text-sm text-[#171717] dark:text-white outline-none focus:border-[#03045E]"
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="button"
                      disabled={!name || !email || !phone}
                      onClick={() => setStep(2)}
                      className="bg-[#03045E] hover:bg-[#020344] transition text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 disabled:opacity-50 shadow-sm"
                    >
                      <span>{lang === "en" ? "Continue" : "Sii Wad"}</span>
                      <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Shop Details & Subscription Plan */}
              {step === 2 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-[#171717] dark:text-white">
                    {lang === "en" ? "Step 2: Shop Profile & Subscription Tier" : "Tallaabada 2: Xogta Dukaanka & Qorshaha"}
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
                      {lang === "en" ? "Store / Business Name *" : "Magaca Dukaanka / Ganacsiga *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder={lang === "en" ? "e.g. Bakaara Fresh Supermarket" : "tusaale: Bakaara Fresh Supermarket"}
                      className="w-full h-12 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl px-4 text-sm text-[#171717] dark:text-white outline-none focus:border-[#03045E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-2">
                      {lang === "en" ? "Business Description" : "Sharaxaadda Ganacsiga"}
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={
                        lang === "en"
                          ? "Describe what your store offers..."
                          : "Sharax waxa uu dukaankaagu iibiyo..."
                      }
                      className="w-full p-4 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl text-sm text-[#171717] dark:text-white outline-none focus:border-[#03045E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider mb-3">
                      {lang === "en" ? "Select Plan (Branch Limits)" : "Dooro Qorshaha (Xadka Laamaha)"}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Starter */}
                      <div
                        onClick={() => setPlan(ShopPlan.Starter)}
                        className={`p-4 rounded-xl border cursor-pointer transition ${
                          plan === ShopPlan.Starter
                            ? "border-[#03045E] bg-[#EFF4FF] dark:bg-[#03045E]/15 ring-2 ring-[#03045E]/20"
                            : "border-[#CCCBD0] dark:border-[#3D3D3D] hover:border-[#03045E]/50"
                        }`}
                      >
                        <span className="font-bold text-base text-[#171717] dark:text-white block">
                          {lang === "en" ? "Starter" : "Bilaaw"}
                        </span>
                        <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5] block mt-1">
                          {lang === "en" ? "1 Physical Branch" : "1 Laan oo Keliya"}
                        </span>
                        <span className="text-sm font-black text-[#03045E] mt-3 block">
                          {lang === "en" ? "5% Commission" : "5% Komishan ah"}
                        </span>
                      </div>

                      {/* Standard */}
                      <div
                        onClick={() => setPlan(ShopPlan.Standard)}
                        className={`p-4 rounded-xl border cursor-pointer transition ${
                          plan === ShopPlan.Standard
                            ? "border-[#03045E] bg-[#EFF4FF] dark:bg-[#03045E]/15 ring-2 ring-[#03045E]/20"
                            : "border-[#CCCBD0] dark:border-[#3D3D3D] hover:border-[#03045E]/50"
                        }`}
                      >
                        <span className="font-bold text-base text-[#171717] dark:text-white block">
                          {lang === "en" ? "Standard" : "Dhexdhexaad"}
                        </span>
                        <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5] block mt-1">
                          {lang === "en" ? "Up to 3 Branches" : "Ilaa 3 Laamood"}
                        </span>
                        <span className="text-sm font-black text-[#03045E] mt-3 block">
                          {lang === "en" ? "4% Commission" : "4% Komishan ah"}
                        </span>
                      </div>

                      {/* Premium */}
                      <div
                        onClick={() => setPlan(ShopPlan.Premium)}
                        className={`p-4 rounded-xl border cursor-pointer transition ${
                          plan === ShopPlan.Premium
                            ? "border-[#03045E] bg-[#EFF4FF] dark:bg-[#03045E]/15 ring-2 ring-[#03045E]/20"
                            : "border-[#CCCBD0] dark:border-[#3D3D3D] hover:border-[#03045E]/50"
                        }`}
                      >
                        <span className="font-bold text-base text-[#171717] dark:text-white block">
                          {lang === "en" ? "Premium" : "Sareeye"}
                        </span>
                        <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5] block mt-1">
                          {lang === "en" ? "Up to 10 Branches" : "Ilaa 10 Laamood"}
                        </span>
                        <span className="text-sm font-black text-[#03045E] mt-3 block">
                          {lang === "en" ? "3% Commission" : "3% Komishan ah"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-6 py-2.5 border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white"
                    >
                      {lang === "en" ? "Back" : "Dib u noqo"}
                    </button>
                    <button
                      type="button"
                      disabled={!shopName}
                      onClick={() => setStep(3)}
                      className="bg-[#03045E] hover:bg-[#020344] transition text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 disabled:opacity-50 shadow-sm"
                    >
                      <span>{lang === "en" ? "Continue" : "Sii Wad"}</span>
                      <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: KYC Document Upload */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#171717] dark:text-white">
                      {lang === "en"
                        ? "Step 3: Business & Identity Verification (KYC)"
                        : "Tallaabada 3: Xaqiijinta Ganacsiga & Aqoonsiga (KYC)"}
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                      {lang === "en"
                        ? "Upload your Somali Trade License and National ID / Passport (PDF or Image, max 5MB)."
                        : "Soo geli Liisankaaga Ganacsiga Soomaaliya iyo Kaarka Aqoonsiga Qaranka / Baasaboorka (PDF ama Sawir, ugu badnaan 5MB)."}
                    </p>
                  </div>

                  {uploadError && (
                    <div className="p-4 rounded-xl bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747] text-xs flex items-center gap-2">
                      <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Trade License */}
                    <div className="p-6 rounded-2xl border border-dashed border-[#CCCBD0] dark:border-[#3D3D3D] bg-[#F4F5F7] dark:bg-[#1E1E1E] text-center">
                      <FileText aria-hidden="true" className="w-[32px] h-[32px] text-[var(--icon-primary)] mx-auto mb-2" />
                      <h4 className="font-bold text-sm text-[#171717] dark:text-white">
                        {lang === "en" ? "Trade License" : "Liisanka Ganacsiga"}
                      </h4>
                      <p className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                        {lang === "en" ? "Government business permit" : "Oggolaanshaha ganacsiga dawladda"}
                      </p>
                      <label className="mt-4 inline-block bg-white dark:bg-[#242424] hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition shadow-sm">
                        {isUploading ? (lang === "en" ? "Uploading..." : "Waa la soo gelinayaa...") : (lang === "en" ? "Upload File" : "Soo Geli Faylka")}
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleFileUpload(e, "TradeLicense")}
                          className="hidden"
                        />
                      </label>
                      {documents.find((d) => d.documentType === "TradeLicense") && (
                        <p className="text-xs text-[#34BF87] font-semibold mt-2 flex items-center justify-center gap-1">
                          <Check aria-hidden="true" className="w-[16px] h-[16px]" /> {lang === "en" ? "Uploaded: " : "Waa la soo geliyay: "} {documents.find((d) => d.documentType === "TradeLicense")?.fileName}
                        </p>
                      )}
                    </div>

                    {/* National ID / Passport */}
                    <div className="p-6 rounded-2xl border border-dashed border-[#CCCBD0] dark:border-[#3D3D3D] bg-[#F4F5F7] dark:bg-[#1E1E1E] text-center">
                      <ShieldCheck aria-hidden="true" className="w-[32px] h-[32px] text-[var(--icon-primary)] mx-auto mb-2" />
                      <h4 className="font-bold text-sm text-[#171717] dark:text-white">
                        {lang === "en" ? "National ID / Passport" : "Aqoonsiga Qaranka / Baasaboor"}
                      </h4>
                      <p className="text-[11px] text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                        {lang === "en" ? "Owner identity verification" : "Xaqiijinta aqoonsiga mulkiilaha"}
                      </p>
                      <label className="mt-4 inline-block bg-white dark:bg-[#242424] hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition shadow-sm">
                        {isUploading ? (lang === "en" ? "Uploading..." : "Waa la soo gelinayaa...") : (lang === "en" ? "Upload File" : "Soo Geli Faylka")}
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleFileUpload(e, "NationalId")}
                          className="hidden"
                        />
                      </label>
                      {documents.find((d) => d.documentType === "NationalId") && (
                        <p className="text-xs text-[#34BF87] font-semibold mt-2 flex items-center justify-center gap-1">
                          <Check aria-hidden="true" className="w-[16px] h-[16px]" /> {lang === "en" ? "Uploaded: " : "Waa la soo geliyay: "} {documents.find((d) => d.documentType === "NationalId")?.fileName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-6 py-2.5 border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white"
                    >
                      {lang === "en" ? "Back" : "Dib u noqo"}
                    </button>
                    <button
                      type="button"
                      disabled={documents.length === 0}
                      onClick={() => setStep(4)}
                      className="bg-[#03045E] hover:bg-[#020344] transition text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 disabled:opacity-50 shadow-sm"
                    >
                      <span>{lang === "en" ? "Continue to Review" : "U Gudub Dib U Eegista"}</span>
                      <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Summary & Submit */}
              {step === 4 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-[#171717] dark:text-white">
                    {lang === "en"
                      ? "Step 4: Application Review & Submission"
                      : "Tallaabada 4: Dib U Eegista & Gudbinta Codsiga"}
                  </h3>

                  {submitError && (
                    <div className="p-4 rounded-xl bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747] text-sm flex items-start gap-2">
                      <AlertCircle aria-hidden="true" className="w-[20px] h-[20px] shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="bg-[#F4F5F7] dark:bg-[#1E1E1E] rounded-2xl p-6 space-y-4 border border-[#CCCBD0] dark:border-[#3D3D3D]">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-[#6B7280] dark:text-[#9A9FA5] block">
                          {lang === "en" ? "Owner:" : "Mulkiilaha:"}
                        </span>
                        <strong className="text-sm text-[#171717] dark:text-white">{name}</strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] dark:text-[#9A9FA5] block">
                          {lang === "en" ? "Email:" : "Iimaylka:"}
                        </span>
                        <strong className="text-sm text-[#171717] dark:text-white">{email}</strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] dark:text-[#9A9FA5] block">
                          {lang === "en" ? "Phone:" : "Teleefanka:"}
                        </span>
                        <strong className="text-sm text-[#171717] dark:text-white">{phone}</strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] dark:text-[#9A9FA5] block">
                          {lang === "en" ? "Shop Name:" : "Magaca Dukaanka:"}
                        </span>
                        <strong className="text-sm text-[#171717] dark:text-white">{shopName}</strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] dark:text-[#9A9FA5] block">
                          {lang === "en" ? "Selected Plan:" : "Qorshaha La Doortay:"}
                        </span>
                        <strong className="text-sm text-[#03045E]">{plan}</strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] dark:text-[#9A9FA5] block">
                          {lang === "en" ? "Verified Documents:" : "Dukumentiyada La Soo Geliyay:"}
                        </span>
                        <strong className="text-sm text-[#171717] dark:text-white">
                          {documents.length} {lang === "en" ? "files attached" : "fayl ayaa ku lifaaqan"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed">
                    {lang === "en"
                      ? "By submitting this application, you agree to the Anzaloti Vendor Terms of Service and certify that all uploaded documentation is authentic and legally valid."
                      : "Markaad gudbiso codsigan, waxaad aqbalaysaa Shuruucda Ganacsatada ee Anzaloti waxaadna caddaynaysaa in dhammaan dukumentiyada la soo geliyay ay yihiin kuwo sax ah oo sharci ah."}
                  </p>

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-6 py-2.5 border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white"
                    >
                      {lang === "en" ? "Back" : "Dib u noqo"}
                    </button>
                    <button aria-label={lang === "en" ? "Submit Application" : "Gudbi Codsiga"}
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleFinalSubmit}
                      className="bg-[#03045E] hover:bg-[#020344] transition text-white px-9 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <RefreshCw aria-hidden="true" className="w-[20px] h-[20px] animate-spin motion-reduce:animate-none" />
                      ) : (
                        <span>{lang === "en" ? "Submit Application" : "Gudbi Codsiga"}</span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
