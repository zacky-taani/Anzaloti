"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguageStore } from "@/lib/i18n";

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
  const lang = useLanguageStore((state) => state.lang);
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
      if (!response.ok || !data.success) throw new Error(data.error || (lang === "so" ? "Lama soo shubi karo taariikhda maaliyadda." : "Unable to load financial history."));
      setBalance(data.balance);
      setPayouts(data.payouts);
      setCommissions(data.commissions);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : (lang === "so" ? "Lama soo shubi karo taariikhda maaliyadda." : "Unable to load financial history."));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { void loadEarnings(); }, [loadEarnings]);

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-black text-[#171717] dark:text-white">
          {lang === "so" ? "Dakhliga & Maaliyadda" : "Earnings & Finance"}
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9A9FA5]">
          {lang === "so"
            ? "Haraaga tooska ah ee boorsada, xaaladda lacag-bixinta, iyo warbixinta komishanka dalab kasta."
            : "Live wallet balance, payout request status, and per-order commission statements."}
        </p>
      </header>
      {error && <div role="alert" className="rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-4 text-sm text-[#FF4747]">{error}</div>}
      {loading && <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5]">{lang === "so" ? "Fadlan sug, waxaa la soo shubayaa dakhliga..." : "Loading earnings..."}</p>}
      {!loading && !error && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {([
              [lang === "so" ? "Diyaar u ah la bixid" : "Available for withdrawal", balance.available],
              [lang === "so" ? "Ku xaniban muddada dacwadda" : "Held during dispute window", balance.held],
              [lang === "so" ? "Sugaya dib-u-eegista xisaab xirka" : "Pending settlement review", balance.pendingSettlement],
              [lang === "so" ? "La bixiyey" : "Recorded as paid", balance.paid],
            ] as const).map(([label, amount]) => (
              <article key={label} className="rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] p-5">
                <p className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5]">{label}</p>
                <p className="mt-2 text-2xl font-black text-[#171717] dark:text-white">${amount.toFixed(2)}</p>
              </article>
            ))}
          </section>
          <section className="rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] p-5">
            <h2 className="mb-4 text-lg font-black text-[#171717] dark:text-white">
              {lang === "so" ? "Taariikhda Lacag Bixinta" : "Payout history"}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#CCCBD0] dark:border-[#3D3D3D] text-xs uppercase text-[#6B7280] dark:text-[#9A9FA5]">
                    <th className="p-3">{lang === "so" ? "Dalabka / Codsiga" : "Order / Request"}</th>
                    <th className="p-3">{lang === "so" ? "Qadarka" : "Amount"}</th>
                    <th className="p-3">{lang === "so" ? "Xaaladda" : "Status"}</th>
                    <th className="p-3">{lang === "so" ? "Dufcadda" : "Batch"}</th>
                    <th className="p-3">{lang === "so" ? "Taariikhda" : "Date"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CCCBD0]/40 dark:divide-[#3D3D3D]/50">
                  {payouts.map((payout) => (
                    <tr key={payout.id}>
                      <td className="p-3 font-semibold text-[#171717] dark:text-white">{payout.orderNumber}</td>
                      <td className="p-3 text-[#171717] dark:text-white">${payout.netAmount.toFixed(2)}</td>
                      <td className="p-3">{payout.batch ? `${payout.batch.status} · external transfer not confirmed` : payout.status}</td>
                      <td className="p-3 text-[#6B7280] dark:text-[#9A9FA5]">{payout.batch?.batchNumber || "—"}</td>
                      <td className="p-3 text-[#6B7280] dark:text-[#9A9FA5]">{new Date(payout.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {payouts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[#6B7280] dark:text-[#9A9FA5]">
                        {lang === "so" ? "Weli ma jiraan diiwaanno lacag bixin ah." : "No payout records yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <section className="rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] p-5">
            <h2 className="mb-4 text-lg font-black text-[#171717] dark:text-white">
              {lang === "so" ? "Bayaanka Komishanka" : "Commission statements"}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#CCCBD0] dark:border-[#3D3D3D] text-xs uppercase text-[#6B7280] dark:text-[#9A9FA5]">
                    <th className="p-3">{lang === "so" ? "Dalabka" : "Order"}</th>
                    <th className="p-3">{lang === "so" ? "Komishanka badeecada" : "Product commission"}</th>
                    <th className="p-3">{lang === "so" ? "Komishanka gaarsiinta" : "Delivery commission"}</th>
                    <th className="p-3">{lang === "so" ? "Wadarta" : "Total"}</th>
                    <th className="p-3">{lang === "so" ? "Taariikhda" : "Date"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CCCBD0]/40 dark:divide-[#3D3D3D]/50">
                  {commissions.map((commission) => (
                    <tr key={commission.id}>
                      <td className="p-3 font-semibold text-[#171717] dark:text-white">{commission.orderNumber}</td>
                      <td className="p-3 text-[#171717] dark:text-white">${commission.productCommission.toFixed(2)}</td>
                      <td className="p-3 text-[#171717] dark:text-white">${commission.deliveryCommission.toFixed(2)}</td>
                      <td className="p-3 font-bold text-[#171717] dark:text-white">${commission.total.toFixed(2)}</td>
                      <td className="p-3 text-[#6B7280] dark:text-[#9A9FA5]">{new Date(commission.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {commissions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[#6B7280] dark:text-[#9A9FA5]">
                        {lang === "so" ? "Weli ma jiraan bayaanno komishan." : "No commission statements yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
