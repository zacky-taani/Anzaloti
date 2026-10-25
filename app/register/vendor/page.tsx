"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";
import {
  Store,
  User,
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

interface UploadedDoc {
  documentType: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export default function VendorRegisterPage() {
  const router = useRouter();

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
      });
  }, []);

  // Document Upload Handler
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    docType: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
        setUploadError(data.error || "Failed to upload file");
        setIsUploading(false);
        return;
      }

      setDocuments((prev) => [
        ...prev.filter((d) => d.documentType !== docType),
        {
          documentType: docType,
          fileUrl: data.fileUrl,
          fileName: data.fileName,
          fileSize: data.fileSize,
          mimeType: data.mimeType,
        },
      ]);
    } catch {
      setUploadError("Network error while uploading file.");
    } finally {
      setIsUploading(false);
    }
  };

  // Final Form Submission
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const session = await getSession();
      if (!session?.user?.id || !session.user.email) {
        setSubmitError("Please sign in or create a customer account before submitting a vendor application.");
        setIsSubmitting(false);
        return;
      }
      if (session.user.email.trim().toLowerCase() !== email.trim().toLowerCase()) {
        setSubmitError("The application email must match the signed-in account.");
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
        setSubmitError(data.error || "Submission failed. Please try again.");
        setIsSubmitting(false);
        return;
      }

      setIsSuccess(true);
    } catch {
      setSubmitError("Network error during submission. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#253D4E]">
      <AuthHeader />

      <main className="flex-1 max-w-[960px] mx-auto px-4 sm:px-8 py-12 w-full">
        {!accountEmail && (
          <div className="mb-6 rounded-xl border border-[#CCCBD0] bg-[#EFF4FF] p-4 text-sm text-[#171717]">
            <p className="font-bold">Sign-in required</p>
            <p className="mt-1 text-[#6B7280]">
              First create a customer account and verify your email, then return here to submit the shop application.
            </p>
            <div className="mt-3 flex gap-4 text-xs font-bold">
              <Link href="/register" className="text-[#2F4EFF] hover:underline">Create account</Link>
              <Link href="/login?callbackUrl=%2Fregister%2Fvendor" className="text-[#2F4EFF] hover:underline">Sign in</Link>
            </div>
          </div>
        )}

        {/* Wizard Stepper Progress */}
        <div className="mb-10">
          <div className="text-center mb-6">
            <span className="px-3 py-1 rounded-full bg-[#DEF9EC] text-[#3BB77E] text-xs font-bold uppercase tracking-wider">
              Vendor Onboarding & KYC
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-[#253D4E] tracking-tight mt-2">
              Apply to Sell on Anzaloti
            </h1>
            <p className="text-sm text-[#7E7E7E] mt-1">
              Join Somalia&apos;s premier multi-vendor marketplace in 4 simple steps
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-xl mx-auto">
            {[
              { num: 1, title: "Owner" },
              { num: 2, title: "Shop & Plan" },
              { num: 3, title: "Documents" },
              { num: 4, title: "Review" },
            ].map((s) => (
              <div key={s.num} className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    step === s.num
                      ? "bg-[#3BB77E] text-white ring-4 ring-[#3BB77E]/20"
                      : step > s.num
                      ? "bg-[#253D4E] text-white"
                      : "bg-[#F4F6FA] text-[#7E7E7E] border border-[#ECECEC]"
                  }`}
                >
                  {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <span className="text-[11px] font-bold mt-1 text-[#7E7E7E] uppercase tracking-wider hidden sm:inline">
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Wizard Content Card */}
        <div className="bg-white rounded-[24px] border border-[#ECECEC] p-6 sm:p-10 shadow-sm">
          {isSuccess ? (
            /* Success Confirmation */
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-[#DEF9EC] text-[#3BB77E] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-black text-[#253D4E]">
                Codsigaagu wuu Gudbay! / Application Submitted!
              </h2>
              <p className="text-sm text-[#7E7E7E] max-w-md mx-auto mt-2 leading-relaxed">
                Thank you, <strong>{name}</strong>. Your shop application for <strong>{shopName}</strong> has been received and is currently under review by our compliance team (typically 24–48 hours).
              </p>
              <div className="mt-8 flex items-center justify-center gap-4">
                <Link
                  href="/login"
                  className="bg-[#253D4E] hover:bg-[#1E2E3B] transition text-white px-8 py-3.5 rounded-[10px] font-bold text-sm"
                >
                  Go to Login
                </Link>
                <Link
                  href="/"
                  className="bg-[#F4F6FA] hover:bg-[#EAEAEA] transition text-[#253D4E] px-8 py-3.5 rounded-[10px] font-bold text-sm border border-[#ECECEC]"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <div>
              {/* Step 1: Owner Information */}
              {step === 1 && (
                <div className="space-y-5">
                  <h3 className="text-xl font-bold text-[#253D4E]">
                    Step 1: Owner Information & Contact
                  </h3>
                  <div>
                    <label className="block text-xs font-bold text-[#7E7E7E] uppercase tracking-wider mb-2">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Maxamed Cali Nuur"
                      className="w-full h-[54px] border border-[#ECECEC] rounded-[10px] px-4 text-sm text-[#253D4E] outline-none focus:border-[#3BB77E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7E7E7E] uppercase tracking-wider mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. vendor@somaliabusiness.so"
                      className="w-full h-[54px] border border-[#ECECEC] rounded-[10px] px-4 text-sm text-[#253D4E] outline-none focus:border-[#3BB77E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7E7E7E] uppercase tracking-wider mb-2">
                      Somali Mobile Phone (for OTP & Orders) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +252 61 500 0000"
                      className="w-full h-[54px] border border-[#ECECEC] rounded-[10px] px-4 text-sm text-[#253D4E] outline-none focus:border-[#3BB77E]"
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="button"
                      disabled={!name || !email || !phone}
                      onClick={() => setStep(2)}
                      className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-[10px] font-bold text-sm flex items-center gap-2 disabled:opacity-50"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Shop Details & Subscription Plan */}
              {step === 2 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-[#253D4E]">
                    Step 2: Shop Profile & Subscription Tier
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-[#7E7E7E] uppercase tracking-wider mb-2">
                      Store / Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="e.g. Bakaara Fresh Supermarket"
                      className="w-full h-[54px] border border-[#ECECEC] rounded-[10px] px-4 text-sm text-[#253D4E] outline-none focus:border-[#3BB77E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7E7E7E] uppercase tracking-wider mb-2">
                      Business Description
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what your store offers..."
                      className="w-full p-4 border border-[#ECECEC] rounded-[10px] text-sm text-[#253D4E] outline-none focus:border-[#3BB77E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7E7E7E] uppercase tracking-wider mb-3">
                      Select Plan (Branch Limits per Analysis.md §5.2)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Starter */}
                      <div
                        onClick={() => setPlan(ShopPlan.Starter)}
                        className={`p-4 rounded-[14px] border cursor-pointer transition ${
                          plan === ShopPlan.Starter
                            ? "border-[#3BB77E] bg-[#DEF9EC]/30 ring-2 ring-[#3BB77E]/20"
                            : "border-[#ECECEC] hover:border-[#3BB77E]/50"
                        }`}
                      >
                        <span className="font-bold text-base text-[#253D4E] block">Starter</span>
                        <span className="text-xs text-[#7E7E7E] block mt-1">1 Physical Branch</span>
                        <span className="text-sm font-black text-[#3BB77E] mt-3 block">5% Commission</span>
                      </div>

                      {/* Standard */}
                      <div
                        onClick={() => setPlan(ShopPlan.Standard)}
                        className={`p-4 rounded-[14px] border cursor-pointer transition ${
                          plan === ShopPlan.Standard
                            ? "border-[#3BB77E] bg-[#DEF9EC]/30 ring-2 ring-[#3BB77E]/20"
                            : "border-[#ECECEC] hover:border-[#3BB77E]/50"
                        }`}
                      >
                        <span className="font-bold text-base text-[#253D4E] block">Standard</span>
                        <span className="text-xs text-[#7E7E7E] block mt-1">Up to 3 Branches</span>
                        <span className="text-sm font-black text-[#3BB77E] mt-3 block">4% Commission</span>
                      </div>

                      {/* Premium */}
                      <div
                        onClick={() => setPlan(ShopPlan.Premium)}
                        className={`p-4 rounded-[14px] border cursor-pointer transition ${
                          plan === ShopPlan.Premium
                            ? "border-[#3BB77E] bg-[#DEF9EC]/30 ring-2 ring-[#3BB77E]/20"
                            : "border-[#ECECEC] hover:border-[#3BB77E]/50"
                        }`}
                      >
                        <span className="font-bold text-base text-[#253D4E] block">Premium</span>
                        <span className="text-xs text-[#7E7E7E] block mt-1">Up to 10 Branches</span>
                        <span className="text-sm font-black text-[#3BB77E] mt-3 block">3% Commission</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-6 py-3 border border-[#ECECEC] rounded-[10px] text-xs font-bold text-[#7E7E7E] hover:text-[#253D4E]"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!shopName}
                      onClick={() => setStep(3)}
                      className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-[10px] font-bold text-sm flex items-center gap-2 disabled:opacity-50"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: KYC Document Upload */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#253D4E]">
                      Step 3: Business & Identity Verification (KYC)
                    </h3>
                    <p className="text-xs text-[#7E7E7E] mt-1">
                      Upload your Somali Trade License and National ID / Passport (PDF or Image, max 5MB).
                    </p>
                  </div>

                  {uploadError && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-[#FF4747] text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Trade License */}
                    <div className="p-6 rounded-[16px] border border-dashed border-[#ECECEC] bg-[#F4F6FA] text-center">
                      <FileText className="w-8 h-8 text-[#3BB77E] mx-auto mb-2" />
                      <h4 className="font-bold text-sm text-[#253D4E]">Trade License (Liisanka Ganacsiga)</h4>
                      <p className="text-[11px] text-[#7E7E7E] mt-1">Government business permit</p>
                      <label className="mt-4 inline-block bg-white hover:bg-gray-50 border border-[#ECECEC] text-[#253D4E] px-4 py-2 rounded-[8px] text-xs font-bold cursor-pointer transition shadow-sm">
                        {isUploading ? "Uploading..." : "Upload File"}
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleFileUpload(e, "TradeLicense")}
                          className="hidden"
                        />
                      </label>
                      {documents.find((d) => d.documentType === "TradeLicense") && (
                        <p className="text-xs text-[#3BB77E] font-semibold mt-2 flex items-center justify-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Uploaded: {documents.find((d) => d.documentType === "TradeLicense")?.fileName}
                        </p>
                      )}
                    </div>

                    {/* National ID / Passport */}
                    <div className="p-6 rounded-[16px] border border-dashed border-[#ECECEC] bg-[#F4F6FA] text-center">
                      <ShieldCheck className="w-8 h-8 text-[#3BB77E] mx-auto mb-2" />
                      <h4 className="font-bold text-sm text-[#253D4E]">National ID / Passport (Aqoonsi)</h4>
                      <p className="text-[11px] text-[#7E7E7E] mt-1">Owner identity verification</p>
                      <label className="mt-4 inline-block bg-white hover:bg-gray-50 border border-[#ECECEC] text-[#253D4E] px-4 py-2 rounded-[8px] text-xs font-bold cursor-pointer transition shadow-sm">
                        {isUploading ? "Uploading..." : "Upload File"}
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleFileUpload(e, "NationalId")}
                          className="hidden"
                        />
                      </label>
                      {documents.find((d) => d.documentType === "NationalId") && (
                        <p className="text-xs text-[#3BB77E] font-semibold mt-2 flex items-center justify-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Uploaded: {documents.find((d) => d.documentType === "NationalId")?.fileName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-6 py-3 border border-[#ECECEC] rounded-[10px] text-xs font-bold text-[#7E7E7E] hover:text-[#253D4E]"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={documents.length === 0}
                      onClick={() => setStep(4)}
                      className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-[10px] font-bold text-sm flex items-center gap-2 disabled:opacity-50"
                    >
                      <span>Continue to Review</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Summary & Submit */}
              {step === 4 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-[#253D4E]">
                    Step 4: Application Review & Submission
                  </h3>

                  {submitError && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-[#FF4747] text-sm flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="bg-[#F4F6FA] rounded-[16px] p-6 space-y-4 border border-[#ECECEC]">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-[#7E7E7E] block">Owner:</span>
                        <strong className="text-sm text-[#253D4E]">{name}</strong>
                      </div>
                      <div>
                        <span className="text-[#7E7E7E] block">Email:</span>
                        <strong className="text-sm text-[#253D4E]">{email}</strong>
                      </div>
                      <div>
                        <span className="text-[#7E7E7E] block">Phone:</span>
                        <strong className="text-sm text-[#253D4E]">{phone}</strong>
                      </div>
                      <div>
                        <span className="text-[#7E7E7E] block">Shop Name:</span>
                        <strong className="text-sm text-[#253D4E]">{shopName}</strong>
                      </div>
                      <div>
                        <span className="text-[#7E7E7E] block">Selected Plan:</span>
                        <strong className="text-sm text-[#3BB77E]">{plan}</strong>
                      </div>
                      <div>
                        <span className="text-[#7E7E7E] block">Verified Documents:</span>
                        <strong className="text-sm text-[#253D4E]">{documents.length} files attached</strong>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#7E7E7E] leading-relaxed">
                    By submitting this application, you agree to the Anzaloti Vendor Terms of Service and certify that all uploaded documentation is authentic and legally valid.
                  </p>

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-6 py-3 border border-[#ECECEC] rounded-[10px] text-xs font-bold text-[#7E7E7E] hover:text-[#253D4E]"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleFinalSubmit}
                      className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-9 py-3.5 rounded-[10px] font-bold text-sm flex items-center gap-2 shadow-sm disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <span>Submit Application</span>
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
