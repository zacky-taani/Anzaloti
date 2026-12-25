"use client";

import { Fragment, useCallback, useState, useEffect } from "react";
import Link from "next/link";
import { useLanguageStore } from "@/lib/i18n";
import {
  Store,
  DollarSign,
  Package,
  Boxes,
  Users,
  AlertTriangle,
  ArrowRight,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
} from "lucide-react";

export default function VendorHubDashboardPage() {
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [shop, setShop] = useState<{
    id: string; name: string; plan: string; status: string; branchesCount: number;
    maxBranches: number; availablePayout: number; heldPayout: number; salesToday: number;
    salesWeek: number; salesMonth: number; lowStockCount: number;
    statusCounts: Record<string, number>;
  } | null>(null);
  const [canViewFinance, setCanViewFinance] = useState(false);
  const [canViewOrders, setCanViewOrders] = useState(false);
  const [canProcessOrders, setCanProcessOrders] = useState(false);
  const [canReviewCancellations, setCanReviewCancellations] = useState(false);
  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [orderFilters, setOrderFilters] = useState({ status: "", branchId: "", from: "", to: "" });
  const [orders, setOrders] = useState<{
    id: string; orderNumber: string; customerName: string | null; branchName: string;
    itemsLabel: string; total: number; vendorNet: number; status: string;
    cancellationRequestedAt: string | null; cancellationRequestReason: string | null;
    deliveryMethod: string; createdAt: string;
    statusHistory: { status: string; changedBy: string; note: string | null; createdAt: string }[];
  }[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("EVC_PLUS");
  const [paymentAccount, setPaymentAccount] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const params = new URLSearchParams({ page: String(page) });
      for (const [key, value] of Object.entries(orderFilters)) {
        if (value) params.set(key, value);
      }
      const response = await fetch(`/api/vendor/dashboard?${params.toString()}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to load vendor dashboard.");
      setShop(data.shop);
      setCanViewFinance(data.canViewFinance);
      setCanViewOrders(data.canViewOrders);
      setCanProcessOrders(data.canProcessOrders);
      setCanReviewCancellations(data.canReviewCancellations);
      setOrders(data.orders);
      setBranches(data.branches);
      setPageCount(data.pageCount);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load vendor dashboard.");
    } finally {
      setLoading(false);
    }
  }, [orderFilters, page]);

  useEffect(() => { void loadDashboard(); }, [loadDashboard]);

  async function handleAdvanceOrderStatus(orderId: string, nextStatus: string) {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          note: `Vendor marked order as ${nextStatus}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Could not update order status.");
      await loadDashboard();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not update order status.");
    }
  }

  async function handleCancellationReview(orderId: string, action: "approve" | "reject") {
    setErrorMessage("");
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not review cancellation request.");
      await loadDashboard();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not review cancellation request.");
    }
  }

  async function handleRequestWithdrawal() {
    if (!shop || shop.availablePayout < 50.0) {
      alert(lang === "en" ? "Minimum withdrawal is $50.00" : "Xaddiga ugu yar waa $50.00");
      return;
    }
    if (!paymentAccount.trim()) {
      setErrorMessage("Enter the mobile-money account for this withdrawal request.");
      return;
    }
    setWithdrawing(true);
    setErrorMessage("");
    try {
      const res = await fetch("/api/vendor/payouts/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod,
          paymentAccount: paymentAccount.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Withdrawal request failed.");
      setWithdrawSuccess(data.message || "Withdrawal request submitted for administrative review; funds have not been transferred.");
      await loadDashboard();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Withdrawal request failed.");
    } finally {
      setWithdrawing(false);
    }
  }

  if (loading && !shop) {
    return <main className="p-8 text-sm text-[#6B7280]">Loading vendor dashboard...</main>;
  }

  if (!shop) {
    return (
      <main className="space-y-4 p-8">
        <p role="alert" className="rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-4 text-sm text-[#FF4747]">{errorMessage || "Vendor dashboard data is unavailable."}</p>
        <button onClick={() => void loadDashboard()} className="rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white">Retry</button>
      </main>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-8 text-[#171717] font-sans">
      {/* Top Welcome Bar */}
      <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
              {shop.name}
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EFF4FF] text-[#03045E]">
              {shop.plan} Plan
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            {lang === "en"
              ? "Vendor Operations Hub • Orders, Multi-Branch Fleet & Finances"
              : "Xarunta Ganacsadaha • Dalabyada, Laamaha & Dhaqaalaha"}
          </p>
        </div>

        {/* Language Switch */}
        <div className="flex items-center gap-1 bg-[#F4F5F7] px-2.5 py-1 rounded-full border border-[#CCCBD0] font-semibold text-xs self-start sm:self-auto">
          <button
            onClick={() => setLang("en")}
            className={`px-2 py-0.5 rounded-full transition ${
              lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717]"
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLang("so")}
            className={`px-2 py-0.5 rounded-full transition ${
              lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717]"
            }`}
          >
            SO
          </button>
        </div>
      </div>

      {withdrawSuccess && (
        <div className="p-4 bg-[rgba(52,191,135,0.12)] border border-[#34BF87]/30 text-[#34BF87] text-xs font-bold rounded-2xl flex items-center gap-2">
          <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
          <span>{withdrawSuccess}</span>
        </div>
      )}
      {errorMessage && (
        <p role="alert" className="rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-4 text-sm text-[#FF4747]">{errorMessage}</p>
      )}
      {loading && <p className="text-xs text-[#6B7280]">Refreshing dashboard...</p>}

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
        {/* Available Payout */}
        {canViewFinance && <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280]">
              {lang === "en" ? "Available Payout" : "Haraaga La Bixi Karo"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#EFF4FF] text-[#34BF87] flex items-center justify-center">
              <DollarSign aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#34BF87]">
            ${shop.availablePayout.toFixed(2)}
          </div>
          <label className="mt-3 text-[11px] font-semibold text-[#6B7280]" htmlFor="payout-method">
            {lang === "en" ? "Mobile-money provider" : "Adeegga Lacagta Teleefanka"}
          </label>
          <select id="payout-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CCCBD0] bg-white px-2 py-2 text-xs">
            <option value="EVC_PLUS">EVC Plus</option>
            <option value="ZAAD">ZAAD</option>
            <option value="SAHAL">SAHAL</option>
          </select>
          <label className="mt-2 text-[11px] font-semibold text-[#6B7280]" htmlFor="payout-account">
            {lang === "en" ? "Mobile-money account" : "Xisaabta Teleefanka"}
          </label>
          <input id="payout-account" value={paymentAccount} onChange={(event) => setPaymentAccount(event.target.value)}
            autoComplete="tel" maxLength={30} placeholder="+252..." className="mt-1 w-full rounded-lg border border-[#CCCBD0] px-2 py-2 text-xs" />
          <button
            onClick={handleRequestWithdrawal}
            disabled={withdrawing || shop.availablePayout < 50 || !paymentAccount.trim()}
            className="w-full mt-3 py-2 bg-[#03045E] hover:bg-[#020344] disabled:opacity-50 text-white font-bold rounded-xl text-xs transition shadow-xs"
          >
            {withdrawing
              ? (lang === "en" ? "Submitting..." : "Waa la dirayaa...")
              : (lang === "en" ? "Request payout (Min $50)" : "Codso Lacag-bixin (Ugu yaraan $50)")}
          </button>
          <span className="mt-2 text-[10px] text-[#6B7280]">
            {lang === "en"
              ? "Request requires approval; this does not transfer funds."
              : "Codsigu wuxuu u baahan yahay oggolaansho; lacagta toos looma wareejinayo."}
          </span>
        </div>}

        {/* Held Balance */}
        {canViewFinance && <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280]">
              {lang === "en" ? "Held Escrow (48h)" : "Lacagta Xayiran (48h)"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center">
              <Clock aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#171717]">
            ${shop.heldPayout.toFixed(2)}
          </div>
          <span className="text-[11px] text-[#6B7280] mt-3 block">
            {lang === "en"
              ? "Releases automatically after dispute window"
              : "Si toos ah ayaa loo fasaxayaa ka dib muddada cabashada"}
          </span>
        </div>}

        {/* Branches Limit */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280]">
              {lang === "en" ? "Fulfillment Branches" : "Laamaha Shaqeynaya"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#EFF4FF] text-[#FE974A] flex items-center justify-center">
              <Store aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#171717]">
            {shop.branchesCount} / {shop.maxBranches}
          </div>
          <Link href="/vendor/branches" className="text-[11px] font-bold text-[#03045E] hover:underline mt-3 block">
            Manage Branches <ArrowRight size={16} aria-hidden="true" className="inline-block align-text-bottom" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-bold text-[#6B7280]">Sales this month</span>
          {canViewFinance && <>
            <div className="text-2xl sm:text-3xl font-black text-[#171717]">${shop.salesMonth.toFixed(2)}</div>
            <span className="mt-3 text-[11px] text-[#6B7280]">Today: ${shop.salesToday.toFixed(2)} · 7 days: ${shop.salesWeek.toFixed(2)}</span>
          </>}
        </div>

        {canViewOrders && (
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" aria-label="Order status breakdown">
            {Object.entries(shop.statusCounts).map(([status, count]) => (
              <div key={status} className="rounded-2xl border border-[#CCCBD0]/70 bg-white p-4">
                <p className="text-[11px] font-bold text-[#6B7280]">{status.replace(/([A-Z])/g, " $1").trim()}</p>
                <p className="mt-1 text-xl font-black text-[#171717]">{count}</p>
              </div>
            ))}
          </section>
        )}

        {/* Inventory Alert */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6B7280]">
              {lang === "en" ? "Low Stock Alerts" : "Digniinta Alaabta"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-[rgba(254,151,74,0.12)] text-[#FE974A] flex items-center justify-center">
              <AlertTriangle aria-hidden="true" className="w-[16px] h-[16px]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#FE974A]">{shop.lowStockCount}</div>
          <Link href="/vendor/inventory" className="text-[11px] font-bold text-[#03045E] hover:underline mt-3 block">
            Restock Inventory <ArrowRight size={16} aria-hidden="true" className="inline-block align-text-bottom" />
          </Link>
        </div>
      </div>

      {/* Vendor Navigation Hub */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/vendor/inventory"
          className="p-5 bg-white rounded-2xl border border-[#CCCBD0]/70 hover:shadow-md hover:border-[#03045E]/50 transition flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] text-[#03045E] flex items-center justify-center shrink-0">
            <Boxes aria-hidden="true" className="w-[24px] h-[24px]" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#171717]">
              {lang === "en" ? "Stock & Transfers" : "Maamulka Alaabta"}
            </h4>
            <span className="text-xs text-[#6B7280]">
              {lang === "en" ? "Transfers, stock counts, restocking" : "Isku wareejinta & tirinta"}
            </span>
          </div>
        </Link>

        <Link
          href="/vendor/branches"
          className="p-5 bg-white rounded-2xl border border-[#CCCBD0]/70 hover:shadow-md hover:border-[#03045E]/50 transition flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] text-[#34BF87] flex items-center justify-center shrink-0">
            <Store aria-hidden="true" className="w-[24px] h-[24px]" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#171717]">
              {lang === "en" ? "Branch Management" : "Maamulka Laamaha"}
            </h4>
            <span className="text-xs text-[#6B7280]">
              {lang === "en" ? "GPS coordinates & branch scoping" : "Goobaha GPS & koodhadhka"}
            </span>
          </div>
        </Link>

        {canProcessOrders && <Link
          href="/vendor/staff"
          className="p-5 bg-white rounded-2xl border border-[#CCCBD0]/70 hover:shadow-md hover:border-[#03045E]/50 transition flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] text-[#FE974A] flex items-center justify-center shrink-0">
            <Users aria-hidden="true" className="w-[24px] h-[24px]" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#171717]">
              {lang === "en" ? "Staff & Roles" : "Shaqaalaha & Xeerarka"}
            </h4>
            <span className="text-xs text-[#6B7280]">
              {lang === "en" ? "Permissions & branch assignments" : "Ogolaanshaha & laamaha"}
            </span>
          </div>
        </Link>}
      </div>

      {/* Orders Fulfillment Queue */}
      <div id="orders-fulfillment" className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#CCCBD0]/40">
          <div>
            <h3 className="font-black text-lg text-[#171717]">
              {lang === "en" ? "Customer Orders to Fulfill" : "Dalabyada U Baahan Diyaarinta"}
            </h3>
            <p className="text-xs text-[#6B7280]">
              {lang === "en"
                ? "Pack items and notify courier dispatch when ready"
                : "Xidh alaabta una yeedh gaadhiga marka aad diyaariso"}
            </p>
          </div>
          {!canViewOrders && (
            <p className="rounded-xl bg-[#F4F5F7] p-4 text-xs text-[#6B7280]">You do not have permission to view orders.</p>
          )}
        </div>

        {canViewOrders && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select aria-label="Filter orders by status" value={orderFilters.status}
              onChange={(event) => { setOrderFilters((current) => ({ ...current, status: event.target.value })); setPage(1); }}
              className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm">
              <option value="">All statuses</option>
              {["PendingPayment", "Paid", "Processing", "ReadyForPickup", "ReadyForDelivery", "InTransit", "Delivered", "Completed", "Cancelled", "Expired"].map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <select aria-label="Filter orders by branch" value={orderFilters.branchId}
              onChange={(event) => { setOrderFilters((current) => ({ ...current, branchId: event.target.value })); setPage(1); }}
              className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm">
              <option value="">All branches</option>
              {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </select>
            <input aria-label="Orders from date" type="date" value={orderFilters.from}
              onChange={(event) => { setOrderFilters((current) => ({ ...current, from: event.target.value })); setPage(1); }}
              className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm" />
            <input aria-label="Orders through date" type="date" value={orderFilters.to}
              onChange={(event) => { setOrderFilters((current) => ({ ...current, to: event.target.value })); setPage(1); }}
              className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm" />
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#CCCBD0]/60 text-[#6B7280] uppercase tracking-wider font-bold">
                <th className="p-3.5">Order Number</th>
                <th className="p-3.5">Customer & Branch</th>
                <th className="p-3.5">Items</th>
                <th className="p-3.5">Total (Net)</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Method</th>
                <th className="p-3.5 text-right">Fulfillment Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CCCBD0] font-medium">
              {canViewOrders && orders.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-sm text-[#6B7280]">No orders match these filters.</td></tr>
              )}
              {orders.map((ord) => (
                <Fragment key={ord.id}>
                <tr className="hover:bg-[#F4F5F7] transition">
                  <td className="p-3.5 font-mono font-bold text-[#171717]">{ord.orderNumber}</td>
                  <td className="p-3.5">
                    <span className="font-bold text-[#171717] block">{ord.customerName || "Customer"}</span>
                    <span className="text-[11px] text-[#6B7280]">{ord.branchName}</span>
                  </td>
                  <td className="p-3.5 text-[#171717]">{ord.itemsLabel}</td>
                  <td className="p-3.5 font-bold">
                    <span className="text-[#171717]">${ord.total.toFixed(2)}</span>{" "}
                    <span className="text-[#34BF87] text-[11px]">(${ord.vendorNet.toFixed(2)} net)</span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ord.status === "Paid"
                          ? "bg-[#EFF4FF] text-[#34BF87]"
                          : ord.status === "ReadyForDelivery"
                          ? "bg-[#EFF4FF] text-[#03045E]"
                          : "bg-[#EFF4FF] text-[#FE974A]"
                      }`}
                    >
                      {ord.status}
                    </span>
                    {ord.cancellationRequestedAt && (
                      <span className="mt-1 block text-[10px] font-bold text-[#FE974A]">Cancellation requested</span>
                    )}
                  </td>
                  <td className="p-3.5 text-[#6B7280]">{ord.deliveryMethod}</td>
                  <td className="p-3.5 text-right space-x-2">
                    {canReviewCancellations && ord.cancellationRequestedAt && (
                      <>
                        <button onClick={() => void handleCancellationReview(ord.id, "approve")}
                          className="rounded-lg bg-[#34BF87] px-2.5 py-1.5 text-xs font-bold text-white">Approve cancel</button>
                        <button onClick={() => void handleCancellationReview(ord.id, "reject")}
                          className="rounded-lg border border-[#CCCBD0] px-2.5 py-1.5 text-xs font-bold">Reject</button>
                      </>
                    )}
                    <button
                      type="button"
                      aria-expanded={expandedOrderId === ord.id}
                      onClick={() => setExpandedOrderId((current) => current === ord.id ? null : ord.id)}
                      className="rounded-lg border border-[#CCCBD0] px-3 py-1.5 text-xs font-bold text-[#03045E]"
                    >
                      Timeline
                    </button>
                    {canProcessOrders && ord.status === "Paid" ? (
                      <button
                        onClick={() => handleAdvanceOrderStatus(ord.id, "Processing")}
                        className="px-3 py-1.5 bg-[#FE974A] hover:bg-[#FE974A] text-white font-bold rounded-lg text-xs transition"
                      >
                        Start Packing
                      </button>
                    ) : canProcessOrders && ord.status === "Processing" ? (
                      <button
                        onClick={() =>
                          handleAdvanceOrderStatus(
                            ord.id,
                            ord.deliveryMethod === "Pickup" ? "ReadyForPickup" : "ReadyForDelivery"
                          )
                        }
                        className="px-3 py-1.5 bg-[#34BF87] hover:bg-[#34BF87] text-white font-bold rounded-lg text-xs transition"
                      >
                        Mark Ready for Courier
                      </button>
                    ) : (
                      <span className="text-xs text-[#6B7280] font-bold">Awaiting Pickup</span>
                    )}
                  </td>
                </tr>
                {expandedOrderId === ord.id && (
                  <tr>
                    <td colSpan={7} className="bg-[#F4F5F7] p-4">
                      <p className="mb-2 text-xs font-bold text-[#171717]">Order timeline</p>
                      <ol className="space-y-2">
                        {ord.statusHistory.map((entry, index) => (
                          <li key={`${entry.status}-${entry.createdAt}-${index}`} className="text-xs text-[#6B7280]">
                            <span className="font-bold text-[#171717]">{entry.status}</span> · {new Date(entry.createdAt).toLocaleString()} · {entry.note || "Status updated"}
                          </li>
                        ))}
                        {ord.statusHistory.length === 0 && <li className="text-xs text-[#6B7280]">No status history is available.</li>}
                      </ol>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {canViewOrders && pageCount > 1 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#6B7280]">Page {page} of {pageCount}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-[#CCCBD0] px-3 py-2 disabled:opacity-50">Previous</button>
              <button disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                className="rounded-lg border border-[#CCCBD0] px-3 py-2 disabled:opacity-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
