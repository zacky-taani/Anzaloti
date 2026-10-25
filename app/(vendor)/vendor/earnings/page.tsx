"use client";

import { useCallback, useEffect, useState } from "react";

type Payout = {
  id: string;
  orderNumber: string;
  orderStatus: string | null;
  netAmount: number;
  status: string;
  releaseDate: string | null;
  createdAt: string;
  batch: { batchNumber: string; status: string; paymentMethod: string | null; createdAt: string } | null;
};

type Commission = {
  id: string;
  orderNumber: string;
  productCommission: number;
  deliveryCommission: number;
  total: number;
  createdAt: string;
};

export default function VendorEarningsPage() {
  const [balance, setBalance] = useState({ available: 0, held: 0, pendingSettlement: 0, paid: 0 });
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEarnings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/vendor/earnings", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to load financial history.");
      setBalance(data.balance);
      setPayouts(data.payouts);
      setCommissions(data.commissions);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load financial history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadEarnings(); }, [loadEarnings]);

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-black text-[#171717]">Earnings & Finance</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Live wallet balance, payout request status, and per-order commission statements.</p>
      </header>
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {loading && <p className="text-sm text-[#6B7280]">Loading earnings...</p>}
      {!loading && !error && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {([
              ["Available for withdrawal", balance.available],
              ["Held during dispute window", balance.held],
              ["Pending settlement review", balance.pendingSettlement],
              ["Recorded as paid", balance.paid],
            ] as const).map(([label, amount]) => (
              <article key={label} className="rounded-2xl border border-[#CCCBD0] bg-white p-5">
                <p className="text-xs font-bold text-[#6B7280]">{label}</p>
                <p className="mt-2 text-2xl font-black text-[#171717]">${amount.toFixed(2)}</p>
              </article>
            ))}
          </section>
          <section className="rounded-2xl border border-[#CCCBD0] bg-white p-5">
            <h2 className="mb-4 text-lg font-black text-[#171717]">Payout history</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead><tr className="border-b text-xs uppercase text-[#6B7280]">
                  <th className="p-3">Order / Request</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Batch</th><th className="p-3">Date</th>
                </tr></thead>
                <tbody className="divide-y">
                  {payouts.map((payout) => (
                    <tr key={payout.id}>
                      <td className="p-3 font-semibold">{payout.orderNumber}</td>
                      <td className="p-3">${payout.netAmount.toFixed(2)}</td>
                      <td className="p-3">{payout.batch ? `${payout.batch.status} · external transfer not confirmed` : payout.status}</td>
                      <td className="p-3">{payout.batch?.batchNumber || "—"}</td>
                      <td className="p-3">{new Date(payout.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {payouts.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-[#6B7280]">No payout records yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <section className="rounded-2xl border border-[#CCCBD0] bg-white p-5">
            <h2 className="mb-4 text-lg font-black text-[#171717]">Commission statements</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead><tr className="border-b text-xs uppercase text-[#6B7280]">
                  <th className="p-3">Order</th><th className="p-3">Product commission</th><th className="p-3">Delivery commission</th><th className="p-3">Total</th><th className="p-3">Date</th>
                </tr></thead>
                <tbody className="divide-y">
                  {commissions.map((commission) => (
                    <tr key={commission.id}>
                      <td className="p-3 font-semibold">{commission.orderNumber}</td>
                      <td className="p-3">${commission.productCommission.toFixed(2)}</td>
                      <td className="p-3">${commission.deliveryCommission.toFixed(2)}</td>
                      <td className="p-3">${commission.total.toFixed(2)}</td>
                      <td className="p-3">{new Date(commission.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {commissions.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-[#6B7280]">No commission statements yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
