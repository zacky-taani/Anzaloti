"use client";

import { useCallback, useEffect, useState } from "react";
import { DollarSign, RefreshCw, CheckCircle2, XCircle } from "lucide-react";

type LedgerEntry = {
  id: string;
  type: string;
  orderNumber: string;
  amount: number;
  status: string;
  reference: string;
  createdAt: string;
};

type PayoutBatch = {
  id: string;
  batchNumber: string;
  processedBy: string;
  approvedBy: string | null;
  totalVendors: number;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  paymentAccount: string | null;
  createdAt: string;
  payouts: { id: string; shopName: string; netAmount: number; status: string }[];
};

type RefundRecord = {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  status: string;
  externalReference: string | null;
  createdAt: string;
};

export default function AdminEarningsPage() {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [batches, setBatches] = useState<PayoutBatch[]>([]);
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadFinance = useCallback(async () => {
    setLoading(true);
    try {
      const [ledgerResponse, batchResponse, refundResponse] = await Promise.all([
        fetch("/api/admin/finance/ledger"),
        fetch("/api/admin/payouts/batches"),
        fetch("/api/admin/refunds"),
      ]);
      const [ledgerData, batchData, refundData] = await Promise.all([
        ledgerResponse.json(),
        batchResponse.json(),
        refundResponse.json(),
      ]);
      if (!ledgerResponse.ok || !ledgerData.success) throw new Error(ledgerData.error || "Unable to load ledger.");
      if (!batchResponse.ok || !batchData.success) throw new Error(batchData.error || "Unable to load payout batches.");
      if (!refundResponse.ok || !refundData.success) throw new Error(refundData.error || "Unable to load refunds.");
      setLedger(ledgerData.ledger);
      setBatches(batchData.batches);
      setRefunds(refundData.refunds);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to load finance data." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  const createBatch = async () => {
    setActing(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/payouts/batches", { method: "POST" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not prepare batch.");
      setMessage({ type: "success", text: data.message });
      await loadFinance();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not prepare batch." });
    } finally {
      setActing(false);
    }
  };

  const reviewBatch = async (batchId: string, action: "approve" | "reject") => {
    const notes = window.prompt(action === "approve" ? "Optional approval notes" : "Reason for rejecting this batch");
    if (action === "reject" && !notes?.trim()) return;
    setActing(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/payouts/batches", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchId, action, notes: notes || undefined }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not review payout batch.");
      setMessage({ type: "success", text: data.message });
      await loadFinance();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not review payout batch." });
    } finally {
      setActing(false);
    }
  };

  const reviewRefund = async (refundId: string, action: "approve" | "reject" | "complete") => {
    const notes = action === "reject" ? window.prompt("Reason for rejecting this refund") : undefined;
    if (action === "reject" && !notes?.trim()) return;
    const externalReference = action === "complete"
      ? window.prompt("Enter the external mobile-money transfer reference")
      : undefined;
    if (action === "complete" && !externalReference?.trim()) return;
    setActing(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refundId, action, notes, externalReference }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not update refund.");
      setMessage({ type: "success", text: data.message });
      await loadFinance();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not update refund." });
    } finally {
      setActing(false);
    }
  };

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#171717]">
            <DollarSign aria-hidden="true" className="h-[24px] w-[24px] text-[#34BF87]" />
            Finance & Payouts
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">Review recorded payments, commissions, refunds, and payout activity.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadFinance} className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-4 py-2 text-sm font-bold">
            <RefreshCw aria-hidden="true" className={`h-[16px] w-[16px] ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} /> Refresh
          </button>
          <button onClick={createBatch} disabled={acting} className="rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
            Prepare payout batch
          </button>
        </div>
      </header>

      {message && <div role="status" className={`rounded-xl border p-3 text-sm ${message.type === "success" ? "border-[#34BF87]/30 bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] text-[#FF4747]"}`}>{message.text}</div>}
      <p className="rounded-xl border border-[#FE974A]/30 bg-[rgba(254,151,74,0.12)] p-3 text-xs text-[#FE974A]">
        Batch approval authorizes external payment only. It does not mark funds as transferred; record actual disbursement through the approved payment operations process.
      </p>

      <section className="space-y-3">
        <h2 className="text-lg font-black text-[#171717]">Payout batches</h2>
        {loading ? <div className="rounded-xl bg-white p-8 text-center text-sm text-[#6B7280]">Loading payout batches...</div> : batches.length === 0 ? (
          <div className="rounded-xl border border-[#CCCBD0] bg-white p-8 text-center text-sm text-[#6B7280]">No payout batches have been prepared.</div>
        ) : batches.map((batch) => (
          <article key={batch.id} className="rounded-2xl border border-[#CCCBD0] bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold text-[#171717]">{batch.batchNumber}</h3>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {batch.totalVendors} vendor(s) · ${batch.totalAmount.toFixed(2)} · {new Date(batch.createdAt).toLocaleString()}
                </p>
                <span className="mt-2 inline-flex rounded-full bg-[#EFF4FF] px-2 py-1 text-[11px] font-bold text-[#03045E]">{batch.status}</span>
                {batch.paymentAccount && (
                  <p className="mt-2 text-xs text-[#171717]">
                    Vendor-requested payout: {batch.paymentMethod} · {batch.paymentAccount}
                  </p>
                )}
              </div>
              {batch.status === "PendingApproval" && (
                <div className="flex gap-2">
                  <button onClick={() => reviewBatch(batch.id, "approve")} disabled={acting} className="inline-flex items-center gap-1 rounded-lg bg-[#34BF87] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                    <CheckCircle2 aria-hidden="true" className="h-[16px] w-[16px]" /> Approve
                  </button>
                  <button onClick={() => reviewBatch(batch.id, "reject")} disabled={acting} className="inline-flex items-center gap-1 rounded-lg bg-[#FF4747] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                    <XCircle aria-hidden="true" className="h-[16px] w-[16px]" /> Reject
                  </button>
                </div>
              )}
            </div>
            {batch.totalAmount > 1000 && batch.status === "PendingApproval" && (
              <p className="mt-3 text-xs font-semibold text-[#FE974A]">This batch exceeds $1,000 and requires approval by a different System Admin.</p>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {batch.payouts.map((payout) => (
                <div key={payout.id} className="rounded-lg bg-[#F4F5F7] p-3 text-xs">
                  <div className="font-bold text-[#171717]">{payout.shopName}</div>
                  <div className="mt-1 text-[#6B7280]">${payout.netAmount.toFixed(2)} · {payout.status}</div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-black text-[#171717]">Refund review</h2>
          <p className="text-xs text-[#6B7280]">Approval does not transfer funds. Record completion only after an external transfer and enter its reference.</p>
        </div>
        {loading ? <div className="rounded-xl bg-white p-8 text-center text-sm text-[#6B7280]">Loading refunds...</div> : refunds.length === 0 ? (
          <div className="rounded-xl border border-[#CCCBD0] bg-white p-8 text-center text-sm text-[#6B7280]">No refunds are awaiting review.</div>
        ) : refunds.map((refund) => (
          <article key={refund.id} className="flex flex-col gap-3 rounded-xl border border-[#CCCBD0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold text-[#171717]">Order {refund.orderId} · ${refund.amount.toFixed(2)}</p>
              <p className="mt-1 text-xs text-[#6B7280]">{refund.reason}</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {refund.status}{refund.externalReference ? ` · Transfer reference: ${refund.externalReference}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {refund.status === "Pending" && (
                <>
                  <button onClick={() => reviewRefund(refund.id, "approve")} disabled={acting} className="rounded-lg bg-[#34BF87] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Approve</button>
                  <button onClick={() => reviewRefund(refund.id, "reject")} disabled={acting} className="rounded-lg bg-[#FF4747] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Reject</button>
                </>
              )}
              {refund.status === "Approved" && (
                <button onClick={() => reviewRefund(refund.id, "complete")} disabled={acting} className="rounded-lg bg-[#171717] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Record external transfer</button>
              )}
            </div>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#CCCBD0] bg-white">
        <div className="border-b border-[#CCCBD0] p-5">
          <h2 className="text-lg font-black text-[#171717]">Transaction ledger</h2>
          <p className="mt-1 text-xs text-[#6B7280]">Latest 250 entries across confirmed payments, commissions, payouts, and refunds.</p>
        </div>
        {loading ? <div className="p-8 text-center text-sm text-[#6B7280]">Loading ledger...</div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F4F5F7] text-xs uppercase text-[#6B7280]">
                <tr><th className="p-3">Date</th><th className="p-3">Type</th><th className="p-3">Order</th><th className="p-3">Reference</th><th className="p-3">Status</th><th className="p-3 text-right">Amount</th></tr>
              </thead>
              <tbody className="divide-y divide-[#CCCBD0]/50">
                {ledger.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap p-3 text-xs text-[#6B7280]">{new Date(entry.createdAt).toLocaleString()}</td>
                    <td className="p-3 font-semibold">{entry.type}</td>
                    <td className="p-3 text-xs">{entry.orderNumber}</td>
                    <td className="max-w-[240px] truncate p-3 text-xs text-[#6B7280]">{entry.reference || "—"}</td>
                    <td className="p-3 text-xs">{entry.status}</td>
                    <td className="p-3 text-right font-bold">${entry.amount.toFixed(2)}</td>
                  </tr>
                ))}
                {ledger.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sm text-[#6B7280]">No finance activity recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
