"use client";

import { ArrowLeft } from "lucide-react";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLanguageStore } from "@/lib/i18n";

export default function CourierApplicationPage() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);

  const requiredDocuments = [
    {
      key: "identity",
      type: "NationalId",
      label: lang === "en" ? "National ID or passport" : "Aqoonsiga Qaranka ama baasaboor",
    },
    {
      key: "license",
      type: "DriverLicense",
      label: lang === "en" ? "Valid driver’s license" : "Liisanka wadista gaadiidka oo sax ah",
    },
    {
      key: "logbook",
      type: "VehicleLogbook",
      label: lang === "en" ? "Vehicle logbook" : "Buugga lahaanshaha gaadiidka (Logbook)",
    },
    {
      key: "inspection",
      type: "Roadworthiness",
      label:
        lang === "en"
          ? "Vehicle inspection / roadworthiness certificate"
          : "Shahaadada badqabka gaadiidka",
    },
  ] as const;

  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [identityType, setIdentityType] = useState<"NationalId" | "Passport">("NationalId");
  const [vehicleClass, setVehicleClass] = useState("Motorcycle");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [mobileMoneyProvider, setMobileMoneyProvider] = useState("EVC_PLUS");
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<{ kycStatus: string; rejectionReason?: string | null } | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadApplicationStatus() {
      try {
        const response = await fetch("/api/courier-application");
        if (response.status === 404) return;
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || (lang === "en" ? "Unable to load application status." : "Lama soo shubi karo xaaladda codsiga."));
        if (!mounted) return;
        setApplicationStatus(data.courier);
        setSubmitted(true);
        if (data.courier.isApproved) router.push("/delivery");
      } catch (statusError) {
        if (mounted && submitted) setError(statusError instanceof Error ? statusError.message : (lang === "en" ? "Unable to load application status." : "Lama soo shubi karo xaaladda codsiga."));
      }
    }
    void loadApplicationStatus();
    const interval = window.setInterval(() => void loadApplicationStatus(), submitted ? 15000 : 60000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [router, submitted, lang]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const documents = [];
      for (const document of requiredDocuments) {
        const file = files[document.key];
        if (!file) throw new Error(lang === "en" ? `Upload your ${document.label.toLowerCase()}.` : `Fadlan soo geli ${document.label.toLowerCase()}.`);
        const formData = new FormData();
        formData.set("file", file);
        formData.set("documentType", document.key === "identity" ? identityType : document.type);
        const uploadResponse = await fetch("/api/uploads/kyc", { method: "POST", body: formData });
        const uploaded = await uploadResponse.json();
        if (!uploadResponse.ok || !uploaded.success) throw new Error(uploaded.error || (lang === "en" ? `Could not upload ${document.label.toLowerCase()}.` : `Lama soo gelin karo ${document.label.toLowerCase()}.`));
        documents.push({
          type: document.key === "identity" ? identityType : document.type,
          fileUrl: uploaded.fileUrl,
          fileName: uploaded.fileName,
          mimeType: uploaded.mimeType,
        });
      }

      const response = await fetch("/api/courier-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleClass, licenseNumber, vehiclePlate, mobileMoneyProvider, mobileMoneyPhone, documents }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || (lang === "en" ? "Could not submit courier application." : "Lama gudbin karo codsiga gaadiidlayda."));
      setApplicationStatus({ kycStatus: "Pending" });
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : (lang === "en" ? "Could not submit courier application." : "Lama gudbin karo codsiga gaadiidlayda."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F5F7] px-4 py-10 text-[#171717]">
      <section className="mx-auto max-w-2xl rounded-3xl border border-[#CCCBD0] bg-white p-6 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-bold text-[#03045E]">
          <ArrowLeft size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {lang === "en" ? "Back to Anzaloti" : "Ku noqo Anzaloti"}
        </Link>
        <h1 className="mt-5 text-2xl font-black">
          {lang === "en" ? "Apply to become a courier" : "Codso inaad noqoto gaadiidle (Courier)"}
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          {lang === "en"
            ? "Courier access is activated only after identity, vehicle, mobile-money, and safety checks are reviewed."
            : "Adeegga gaadiidlenimada waxaa la howlgeliyaa kaliya ka dib marka la xaqiijiyo aqoonsigaaga, gaadiidkaaga, xisaabta teleefanka, iyo badqabka."}
        </p>
        {submitted && applicationStatus ? (
          <div className="mt-6 space-y-3 rounded-2xl border border-[#FE974A]/30 bg-[rgba(254,151,74,0.12)] p-5">
            <h2 className="font-black">
              {lang === "en"
                ? `Application ${applicationStatus.kycStatus.toLowerCase()}`
                : `Xaaladda codsiga: ${
                    applicationStatus.kycStatus === "Pending"
                      ? "Waa la sugayaa"
                      : applicationStatus.kycStatus === "Approved"
                      ? "Waa la aqbalay"
                      : "Waa la diiday"
                  }`}
            </h2>
            <p className="text-sm">
              {lang === "en"
                ? "Your documents are private. Platform Logistics must verify your identity, mobile-money account, and safety checks before courier access is enabled."
                : "Dukumentiyadaadu waa kuwo qarsoodi ah. Kooxda Saadka ee Anzaloti waa inay hubiyaan aqoonsigaaga, xisaabta lacagta teleefanka, iyo badqabka ka hor inta aan la oggolaan."}
            </p>
            {applicationStatus.rejectionReason && (
              <p className="text-sm font-semibold text-[#FF4747]">
                {lang === "en" ? "Review note: " : "Sababta diidmada: "}
                {applicationStatus.rejectionReason}
              </p>
            )}
            {error && <p role="alert" className="text-sm text-[#FF4747]">{error}</p>}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                {lang === "en" ? "Vehicle class" : "Nooca Gaadiidka"}
                <select
                  value={vehicleClass}
                  onChange={(event) => setVehicleClass(event.target.value)}
                  className="mt-1 block w-full rounded-xl border border-[#CCCBD0] bg-white px-3 py-2.5"
                >
                  <option value="Motorcycle">{lang === "en" ? "Motorcycle" : "Mooto"}</option>
                  <option value="Bicycle">{lang === "en" ? "Bicycle" : "Baaskiil"}</option>
                  <option value="Van">{lang === "en" ? "Van" : "Gaari Van ah"}</option>
                  <option value="Car">{lang === "en" ? "Car" : "Gaari Caadi ah"}</option>
                </select>
              </label>
              <label className="text-sm font-bold">
                {lang === "en" ? "Vehicle plate" : "Taargada Gaadiidka"}
                <input
                  required
                  value={vehiclePlate}
                  onChange={(event) => setVehiclePlate(event.target.value)}
                  maxLength={20}
                  placeholder={lang === "en" ? "e.g. MOG-12345" : "tusaale: MOG-12345"}
                  className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2.5"
                />
              </label>
              <label className="text-sm font-bold sm:col-span-2">
                {lang === "en" ? "Driver’s license number" : "Lambarka Liisanka Wadista"}
                <input
                  required
                  minLength={4}
                  value={licenseNumber}
                  onChange={(event) => setLicenseNumber(event.target.value)}
                  placeholder={lang === "en" ? "e.g. DL-884920" : "tusaale: DL-884920"}
                  className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2.5"
                />
              </label>
              <label className="text-sm font-bold">
                {lang === "en" ? "Mobile-money provider" : "Adeegga Lacagta Teleefanka"}
                <select
                  value={mobileMoneyProvider}
                  onChange={(event) => setMobileMoneyProvider(event.target.value)}
                  className="mt-1 block w-full rounded-xl border border-[#CCCBD0] bg-white px-3 py-2.5"
                >
                  <option value="EVC_PLUS">EVC Plus</option>
                  <option value="ZAAD">ZAAD</option>
                  <option value="SAHAL">SAHAL</option>
                </select>
              </label>
              <label className="text-sm font-bold">
                {lang === "en" ? "Wallet phone number" : "Teleefanka Lacag-qaadashada"}
                <input
                  required
                  minLength={6}
                  maxLength={30}
                  value={mobileMoneyPhone}
                  onChange={(event) => setMobileMoneyPhone(event.target.value)}
                  placeholder={lang === "en" ? "e.g. 061XXXXXXX" : "tusaale: 061XXXXXXX"}
                  className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2.5"
                />
              </label>
            </div>
            <div className="space-y-4">
              {requiredDocuments.map((document) => (
                <label key={document.key} className="block text-sm font-bold">
                  {document.label} <span className="text-[#FF4747]">*</span>
                  {document.key === "identity" && (
                    <select
                      value={identityType}
                      onChange={(event) => setIdentityType(event.target.value as "NationalId" | "Passport")}
                      className="mb-2 mt-1 block w-full rounded-xl border border-[#CCCBD0] bg-white px-3 py-2.5"
                    >
                      <option value="NationalId">{lang === "en" ? "National ID" : "Kaarka Aqoonsiga Qaranka"}</option>
                      <option value="Passport">{lang === "en" ? "Passport" : "Baasaboor"}</option>
                    </select>
                  )}
                  <input
                    required
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                    onChange={(event) =>
                      setFiles((current) => ({ ...current, [document.key]: event.target.files?.[0] || null }))
                    }
                    className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#EFF4FF] file:px-3 file:py-2 file:font-bold file:text-[#03045E]"
                  />
                  <span className="mt-1 block text-xs font-normal text-[#6B7280]">
                    {lang === "en" ? "PDF or image, max 5 MB." : "PDF ama sawir, ugu badnaan 5 MB."}
                  </span>
                </label>
              ))}
            </div>
            {error && <p role="alert" className="rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-3 text-sm text-[#FF4747]">{error}</p>}
            <button
              disabled={busy}
              className="w-full rounded-xl bg-[#03045E] px-5 py-3 font-bold text-white disabled:opacity-50"
            >
              {busy
                ? lang === "en"
                  ? "Submitting application..."
                  : "Waa la gudbinayaa codsiga..."
                : lang === "en"
                ? "Submit for review"
                : "Gudbi si dib loogu eego"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
