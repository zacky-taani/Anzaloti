"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldAlert, FileText, CheckCircle2 } from "lucide-react";

type DisputeItem = {
  id: string;
  orderId: string;
  shopId: string;
  shopName: string;
  raisedBy: string;
  reason: string;
  description: string;
  status: string;
  shopResponse: string | null;
  createdAt: string;
  evidence: { id: string; fileUrl: string; fileType: string | null }[];
  ruling: { outcome: string; refundAmount: number | null; notes: string } | null;
  order: {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    customerName: string | null;
    contactPhone: string | null;
    items: { productName: string | null; quantity: number; unitPrice: number }[];
  } | null;
};

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [filter, setFilter] = useState("Open");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<DisputeItem | null>(null);
  const [outcome, setOutcome] = useState("RefundFull");
  const [refundAmount, setRefundAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadDisputes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/disputes?status=${encodeURIComponent(filter)}`);
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to load disputes.");
      setDisputes(data.disputes);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to load disputes." });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadDisputes();
  }, [loadDisputes]);

  const submitRuling = async () => {
    if (!selected) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/disputes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disputeId: selected.id,
          outcome,
          refundAmount: outcome === "RefundPartial" ? Number(refundAmount) : undefined,
          notes,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to record dispute ruling.");
      setSelected(null);
      setNotes("");
      setRefundAmount("");
      setMessage({ type: "success", text: data.message });
      await loadDisputes();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to record dispute ruling." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#171717]">
            <ShieldAlert aria-hidden="true" className="h-[24px] w-[24px] text-[#FF4747]" />
            Dispute Resolution
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">Review customer and shop evidence and record a reasoned ruling.</p>
        </div>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm"
            aria-label="Filter disputes by status"
          >
            <option value="Open">Open</option>
            <option value="ShopResponded">Shop responded</option>
            <option value="Escalated">Escalated</option>
            <option value="Ruled">Ruled</option>
            <option value="Closed">Closed</option>
          </select>
          <button onClick={loadDisputes} className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm font-bold">
            <RefreshCw aria-hidden="true" className={`h-[16px] w-[16px] ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} /> Refresh
          </button>
        </div>
      </header>

      {message && (
        <div role="status" className={`rounded-xl border p-3 text-sm ${message.type === "success" ? "border-[#34BF87]/30 bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] text-[#FF4747]"}`}>
          {message.text}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#CCCBD0] bg-white">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#6B7280]">Loading dispute queue...</div>
        ) : disputes.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6B7280]">No disputes found for this status.</div>
        ) : (
          <div className="divide-y divide-[#CCCBD0]/60">
            {disputes.map((dispute) => (
              <article key={dispute.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#171717]">{dispute.order?.orderNumber || dispute.orderId}</span>
                    <span className="rounded-full bg-[#EFF4FF] px-2 py-1 text-[11px] font-bold text-[#03045E]">{dispute.status}</span>
                    <span className="rounded-full bg-[rgba(254,151,74,0.12)] px-2 py-1 text-[11px] font-bold text-[#FE974A]">{dispute.reason}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#171717]">{dispute.description}</p>
                  <p className="mt-2 text-xs text-[#6B7280]">
                    Shop: {dispute.shopName} · Customer: {dispute.order?.customerName || dispute.raisedBy} · Order total: ${dispute.order?.total.toFixed(2) || "Unavailable"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelected(dispute);
                    setOutcome("RefundFull");
                    setRefundAmount("");
                    setNotes("");
                    setMessage(null);
                  }}
                  disabled={Boolean(dispute.ruling) || !["Open", "ShopResponded", "Escalated"].includes(dispute.status)}
                  className="rounded-xl bg-[#03045E] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {dispute.ruling ? "Ruling recorded" : "Review & rule"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/50 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="dispute-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="dispute-title" className="text-xl font-black text-[#171717]">Review dispute: {selected.order?.orderNumber}</h2>
            <p className="mt-3 rounded-xl bg-[#F4F5F7] p-4 text-sm text-[#171717]">{selected.description}</p>
            {selected.shopResponse && <p className="mt-3 rounded-xl bg-[#EFF4FF] p-4 text-sm text-[#171717]"><strong>Shop response:</strong> {selected.shopResponse}</p>}
            <div className="mt-4">
              <h3 className="text-sm font-bold text-[#171717]">Evidence ({selected.evidence.length})</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.evidence.map((evidence) => (
                  <a
                    key={evidence.id}
                    href={evidence.fileUrl.startsWith("/") || evidence.fileUrl.startsWith("https://") ? evidence.fileUrl : undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#CCCBD0] px-3 py-2 text-xs font-bold text-[#03045E]"
                  >
                    <FileText aria-hidden="true" className="h-[16px] w-[16px]" /> {evidence.fileType || "Evidence file"}
                  </a>
                ))}
                {selected.evidence.length === 0 && <span className="text-xs text-[#6B7280]">No evidence attached.</span>}
              </div>
            </div>
            {selected.order?.items && (
              <ul className="mt-4 space-y-1 text-xs text-[#6B7280]">
                {selected.order.items.map((item, index) => (
                  <li key={`${item.productName}-${index}`}>{item.quantity} × {item.productName || "Product"} (${item.unitPrice.toFixed(2)})</li>
                ))}
              </ul>
            )}
            {selected.ruling ? (
              <div className="mt-5 rounded-xl bg-[rgba(52,191,135,0.12)] p-4 text-sm text-[#34BF87]">
                <CheckCircle2 aria-hidden="true" className="mr-2 inline h-[16px] w-[16px]" />{selected.ruling.outcome}: {selected.ruling.notes}
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <label className="block text-xs font-bold text-[#171717]">
                  Ruling
                  <select value={outcome} onChange={(event) => setOutcome(event.target.value)} className="mt-1 w-full rounded-xl border border-[#CCCBD0] bg-white p-3 text-sm">
                    <option value="RefundFull">Full refund</option>
                    <option value="RefundPartial">Partial refund</option>
                    <option value="FavorShop">Favor shop</option>
                    <option value="Replacement">Replacement</option>
                  </select>
                </label>
                {outcome === "RefundPartial" && (
                  <label className="block text-xs font-bold text-[#171717]">
                    Refund amount (max ${selected.order?.total.toFixed(2) || "0.00"})
                    <input type="number" min="0.01" max={selected.order?.total} step="0.01" value={refundAmount} onChange={(event) => setRefundAmount(event.target.value)} className="mt-1 w-full rounded-xl border border-[#CCCBD0] p-3 text-sm" />
                  </label>
                )}
                <label className="block text-xs font-bold text-[#171717]">
                  Decision notes
                  <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1 w-full rounded-xl border border-[#CCCBD0] p-3 text-sm" />
                </label>
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setSelected(null)} className="rounded-xl border border-[#CCCBD0] px-4 py-2 text-sm font-bold">Close</button>
              {!selected.ruling && (
                <button onClick={submitRuling} disabled={submitting || notes.trim().length < 5} className="rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
                  {submitting ? "Saving..." : "Record ruling"}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
