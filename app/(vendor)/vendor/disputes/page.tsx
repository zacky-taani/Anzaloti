"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguageStore } from "@/lib/i18n";

type VendorDispute = {
  id: string;
  reason: string;
  description: string;
  status: string;
  shopResponse: string | null;
  createdAt: string;
  evidence: { id: string; fileUrl: string; fileType: string | null }[];
  order: { id: string; orderNumber: string; status: string; total: number; createdAt: string } | null;
};

export default function VendorDisputesPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [disputes, setDisputes] = useState<VendorDispute[]>([]);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<string | null>(null);

  const loadDisputes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/vendor/disputes", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || (lang === "so" ? "Lama soo shubi karo codsiyada." : "Unable to load requests."));
      setDisputes(data.disputes);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : (lang === "so" ? "Lama soo shubi karo codsiyada." : "Unable to load requests."));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { void loadDisputes(); }, [loadDisputes]);

  async function submitResponse(disputeId: string) {
    setSaving(disputeId);
    setError("");
    try {
      const response = await fetch("/api/vendor/disputes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disputeId, response: responses[disputeId] || "" }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || (lang === "so" ? "Lama gudbin karo jawaabta." : "Unable to submit response."));
      await loadDisputes();
      setResponses((current) => ({ ...current, [disputeId]: "" }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : (lang === "so" ? "Lama gudbin karo jawaabta." : "Unable to submit response."));
    } finally {
      setSaving(null);
    }
  }

  return (
    <main className="space-y-5">
      <header>
        <h1 className="text-2xl font-black text-[#171717] dark:text-white">
          {lang === "so" ? "Codsiyada Celinta & Cabashooyinka" : "Returns & dispute requests"}
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9A9FA5]">
          {lang === "so"
            ? "Dib u eeg caddaymaha macaamiilka oo gudbi jawaabta dukaanka si madashu u go'aamiso."
            : "Review customer evidence and submit one shop response for platform arbitration."}
        </p>
      </header>
      {error && <p role="alert" className="rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-4 text-sm text-[#FF4747]">{error}</p>}
      {loading && <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5]">{lang === "so" ? "Fadlan sug, waxaa la soo shubayaa codsiyada..." : "Loading requests..."}</p>}
      {!loading && !error && disputes.length === 0 && (
        <div className="rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] p-8 text-center text-sm text-[#6B7280] dark:text-[#9A9FA5]">
          {lang === "so" ? "Ma jiraan codsiyo celin ama cabashooyin furan." : "No open return or dispute requests."}
        </div>
      )}
      {disputes.map((dispute) => (
        <article key={dispute.id} className="space-y-4 rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-[#171717] dark:text-white">{dispute.order?.orderNumber || (lang === "so" ? "Dalab" : "Order")} · {dispute.reason}</h2>
              <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9A9FA5]">
                {dispute.status} · {dispute.order?.status || (lang === "so" ? "Xaaladda dalabka lama hayo" : "Order status unavailable")} · ${dispute.order?.total.toFixed(2) || "0.00"}
              </p>
            </div>
            <time className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">{new Date(dispute.createdAt).toLocaleString()}</time>
          </div>
          <p className="whitespace-pre-wrap text-sm text-[#171717] dark:text-white">{dispute.description}</p>
          {dispute.evidence.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {dispute.evidence.map((item) => (
                <a key={item.id} href={item.fileUrl} target="_blank" rel="noreferrer"
                  className="rounded-lg border border-[#CCCBD0] dark:border-[#3D3D3D] px-3 py-2 text-xs font-semibold text-[#03045E] hover:underline">
                  {lang === "so" ? "Eeg caddaynta" : "View evidence"}{item.fileType ? ` (${item.fileType})` : ""}
                </a>
              ))}
            </div>
          )}
          {dispute.status === "Open" ? (
            <div className="space-y-2">
              <label htmlFor={`response-${dispute.id}`} className="text-xs font-bold text-[#171717] dark:text-white">
                {lang === "so" ? "Jawaabta dukaanka" : "Shop response"}
              </label>
              <textarea id={`response-${dispute.id}`} value={responses[dispute.id] || ""}
                onChange={(event) => setResponses((current) => ({ ...current, [dispute.id]: event.target.value }))}
                maxLength={2000} rows={3} className="w-full rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] text-[#171717] dark:text-white p-3 text-sm outline-none focus:border-[#03045E]"
                placeholder={lang === "so" ? "Sharax jawaabta dukaanka ee ku saabsan codsiga macaamiilka." : "Explain the shop's response to the customer's request."} />
              <button onClick={() => void submitResponse(dispute.id)}
                disabled={saving === dispute.id || (responses[dispute.id] || "").trim().length < 5}
                className="rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white hover:bg-[#020344] transition disabled:opacity-50">
                {saving === dispute.id ? (lang === "so" ? "Waa la gudbinayaa..." : "Submitting...") : (lang === "so" ? "Gudbi Jawaabta" : "Submit response")}
              </button>
            </div>
          ) : (
            <p className="rounded-xl bg-[#F4F5F7] dark:bg-[#242424] p-3 text-xs text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "so" ? "Jawaabta dukaanka: " : "Shop response: "}{dispute.shopResponse || (lang === "so" ? "Sugaya go'aanka dhexdhexaadinta." : "Awaiting arbitration.")}
            </p>
          )}
        </article>
      ))}
    </main>
  );
}
