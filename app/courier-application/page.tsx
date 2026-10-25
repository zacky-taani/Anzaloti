"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const requiredDocuments = [
  { key: "identity", type: "NationalId", label: "National ID or passport" },
  { key: "license", type: "DriverLicense", label: "Valid driver’s license" },
  { key: "logbook", type: "VehicleLogbook", label: "Vehicle logbook" },
  { key: "inspection", type: "Roadworthiness", label: "Vehicle inspection / roadworthiness certificate" },
] as const;

export default function CourierApplicationPage() {
  const router = useRouter();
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
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to load application status.");
        if (!mounted) return;
        setApplicationStatus(data.courier);
        setSubmitted(true);
        if (data.courier.isApproved) router.push("/delivery");
      } catch (statusError) {
        if (mounted && submitted) setError(statusError instanceof Error ? statusError.message : "Unable to load application status.");
      }
    }
    void loadApplicationStatus();
    const interval = window.setInterval(() => void loadApplicationStatus(), submitted ? 15000 : 60000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [router, submitted]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const documents = [];
      for (const document of requiredDocuments) {
        const file = files[document.key];
        if (!file) throw new Error(`Upload your ${document.label.toLowerCase()}.`);
        const formData = new FormData();
        formData.set("file", file);
        formData.set("documentType", document.key === "identity" ? identityType : document.type);
        const uploadResponse = await fetch("/api/uploads/kyc", { method: "POST", body: formData });
        const uploaded = await uploadResponse.json();
        if (!uploadResponse.ok || !uploaded.success) throw new Error(uploaded.error || `Could not upload ${document.label.toLowerCase()}.`);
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
      if (!response.ok || !data.success) throw new Error(data.error || "Could not submit courier application.");
      setApplicationStatus({ kycStatus: "Pending" });
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit courier application.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F5F7] px-4 py-10 text-[#171717]">
      <section className="mx-auto max-w-2xl rounded-3xl border border-[#CCCBD0] bg-white p-6 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-bold text-[#2F4EFF]">← Back to Anzaloti</Link>
        <h1 className="mt-5 text-2xl font-black">Apply to become a courier</h1>
        <p className="mt-2 text-sm text-[#6B7280]">Courier access is activated only after identity, vehicle, mobile-money, and safety checks are reviewed.</p>
        {submitted && applicationStatus ? (
          <div className="mt-6 space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="font-black">Application {applicationStatus.kycStatus.toLowerCase()}</h2>
            <p className="text-sm">Your documents are private. Platform Logistics must verify your identity, mobile-money account, and safety checks before courier access is enabled.</p>
            {applicationStatus.rejectionReason && <p className="text-sm font-semibold text-red-800">Review note: {applicationStatus.rejectionReason}</p>}
            {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">Vehicle class
              <select value={vehicleClass} onChange={(event) => setVehicleClass(event.target.value)} className="mt-1 block w-full rounded-xl border border-[#CCCBD0] bg-white px-3 py-2.5">
                <option>Motorcycle</option><option>Bicycle</option><option>Van</option><option>Car</option>
              </select>
            </label>
            <label className="text-sm font-bold">Vehicle plate
              <input required value={vehiclePlate} onChange={(event) => setVehiclePlate(event.target.value)} maxLength={20} className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2.5" />
            </label>
            <label className="text-sm font-bold sm:col-span-2">Driver’s license number
              <input required minLength={4} value={licenseNumber} onChange={(event) => setLicenseNumber(event.target.value)} className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2.5" />
            </label>
            <label className="text-sm font-bold">Mobile-money provider
              <select value={mobileMoneyProvider} onChange={(event) => setMobileMoneyProvider(event.target.value)} className="mt-1 block w-full rounded-xl border border-[#CCCBD0] bg-white px-3 py-2.5">
                <option value="EVC_PLUS">EVC Plus</option><option value="ZAAD">ZAAD</option><option value="SAHAL">SAHAL</option>
              </select>
            </label>
            <label className="text-sm font-bold">Wallet phone number
              <input required minLength={6} maxLength={30} value={mobileMoneyPhone} onChange={(event) => setMobileMoneyPhone(event.target.value)} className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2.5" />
            </label>
          </div>
          <div className="space-y-4">
            {requiredDocuments.map((document) => (
              <label key={document.key} className="block text-sm font-bold">
                {document.label} <span className="text-red-600">*</span>
                {document.key === "identity" && (
                  <select value={identityType} onChange={(event) => setIdentityType(event.target.value as "NationalId" | "Passport")} className="mb-2 mt-1 block w-full rounded-xl border border-[#CCCBD0] bg-white px-3 py-2.5">
                    <option value="NationalId">National ID</option><option value="Passport">Passport</option>
                  </select>
                )}
                <input required type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp" onChange={(event) => setFiles((current) => ({ ...current, [document.key]: event.target.files?.[0] || null }))} className="mt-1 block w-full rounded-xl border border-[#CCCBD0] px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#EFF4FF] file:px-3 file:py-2 file:font-bold file:text-[#2F4EFF]" />
                <span className="mt-1 block text-xs font-normal text-[#6B7280]">PDF or image, max 5 MB.</span>
              </label>
            ))}
          </div>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#2F4EFF] px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? "Submitting application..." : "Submit for review"}</button>
        </form>
        )}
      </section>
    </main>
  );
}
