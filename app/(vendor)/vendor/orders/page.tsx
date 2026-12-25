"use client";

import { Fragment, useCallback, useState, useEffect } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Store,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  RefreshCw,
} from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

export default function VendorOrdersPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [canViewOrders, setCanViewOrders] = useState(false);
  const [canProcessOrders, setCanProcessOrders] = useState(false);
  const [canReviewCancellations, setCanReviewCancellations] = useState(false);
  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [orderFilters, setOrderFilters] = useState({ status: "", branchId: "", from: "", to: "" });
  const [orders, setOrders] = useState<{
    id: string;
    orderNumber: string;
    customerName: string | null;
    branchName: string;
    itemsLabel: string;
    total: number;
    vendorNet: number;
    status: string;
    cancellationRequestedAt: string | null;
    cancellationRequestReason: string | null;
    deliveryMethod: string;
    createdAt: string;
    statusHistory: { status: string; changedBy: string; note: string | null; createdAt: string }[];
  }[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const params = new URLSearchParams({ page: String(page) });
      for (const [key, value] of Object.entries(orderFilters)) {
        if (value) params.set(key, value);
      }
      const response = await fetch(`/api/vendor/dashboard?${params.toString()}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || (lang === "so" ? "Lama soo shubi karo dalabyada ganacsadaha." : "Unable to load vendor orders."));
      setCanViewOrders(data.canViewOrders);
      setCanProcessOrders(data.canProcessOrders);
      setCanReviewCancellations(data.canReviewCancellations);
      setOrders(data.orders);
      setBranches(data.branches);
      setPageCount(data.pageCount);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : (lang === "so" ? "Lama soo shubi karo dalabyada ganacsadaha." : "Unable to load vendor orders."));
    } finally {
      setLoading(false);
    }
  }, [orderFilters, page, lang]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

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
      await loadOrders();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not update order status.");
    }
  }

  async function handleCancellationReview(orderId: string, action: "approve" | "reject") {
    setErrorMessage("");
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not review cancellation.");
      await loadOrders();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not review cancellation.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#171717] tracking-tight">
            {lang === "en" ? "Orders & Fulfillment Management" : "Maamulka Dalabyada & Diyaarinta"}
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            {lang === "en"
              ? "Track customer orders across branches, prepare packages, and dispatch to couriers"
              : "La soco dalabyada laamaha, diari xirmooyinka, una wareeji gaadiidka"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => void loadOrders()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#CCCBD0] text-xs font-bold text-[#171717] rounded-xl hover:bg-[#F4F5F7] transition"
          >
            <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} />
            <span>{lang === "so" ? "Cusbooneysii" : "Refresh"}</span>
          </button>
          <Link
            href="/vendor"
            className="px-4 py-2 bg-[#03045E] text-white text-xs font-bold rounded-xl hover:bg-[#020344] transition"
          >
            {lang === "so" ? "Ku noqo Warbixinta" : "Back to Dashboard"}
          </Link>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 rounded-xl text-xs font-bold text-[#FF4747]">
          {errorMessage}
        </div>
      )}

      {/* Orders Filter & Table */}
      <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter orders by status"
            value={orderFilters.status}
            onChange={(event) => {
              setOrderFilters((current) => ({ ...current, status: event.target.value }));
              setPage(1);
            }}
            className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm outline-none focus:border-[#03045E]"
          >
            <option value="">{lang === "so" ? "Dhammaan xaaladaha" : "All statuses"}</option>
            {[
              "PendingPayment",
              "Paid",
              "Processing",
              "ReadyForPickup",
              "ReadyForDelivery",
              "InTransit",
              "Delivered",
              "Completed",
              "Cancelled",
              "Expired",
            ].map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter orders by branch"
            value={orderFilters.branchId}
            onChange={(event) => {
              setOrderFilters((current) => ({ ...current, branchId: event.target.value }));
              setPage(1);
            }}
            className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm outline-none focus:border-[#03045E]"
          >
            <option value="">{lang === "so" ? "Dhammaan laamaha" : "All branches"}</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
          <input
            aria-label="Orders from date"
            type="date"
            value={orderFilters.from}
            onChange={(event) => {
              setOrderFilters((current) => ({ ...current, from: event.target.value }));
              setPage(1);
            }}
            className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm outline-none focus:border-[#03045E]"
          />
          <input
            aria-label="Orders through date"
            type="date"
            value={orderFilters.to}
            onChange={(event) => {
              setOrderFilters((current) => ({ ...current, to: event.target.value }));
              setPage(1);
            }}
            className="rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm outline-none focus:border-[#03045E]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#CCCBD0]/60 text-[#6B7280] uppercase tracking-wider font-bold">
                <th className="p-3.5">{lang === "so" ? "Lambarka Dalabka" : "Order Number"}</th>
                <th className="p-3.5">{lang === "so" ? "Macaamiilka & Laanta" : "Customer & Branch"}</th>
                <th className="p-3.5">{lang === "so" ? "Badeecadaha" : "Items"}</th>
                <th className="p-3.5">{lang === "so" ? "Wadarta (Saafi)" : "Total (Net)"}</th>
                <th className="p-3.5">{lang === "so" ? "Xaaladda" : "Status"}</th>
                <th className="p-3.5">{lang === "so" ? "Habka" : "Method"}</th>
                <th className="p-3.5 text-right">{lang === "so" ? "Ficilka Fulinta" : "Fulfillment Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CCCBD0] font-medium">
              {canViewOrders && orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sm text-[#6B7280]">
                    {lang === "so" ? "Ma jiraan dalabyo waafaqsan shaandhayntan." : "No orders match these filters."}
                  </td>
                </tr>
              )}
              {orders.map((ord) => (
                <Fragment key={ord.id}>
                  <tr className="hover:bg-[#F4F5F7] transition">
                    <td className="p-3.5 font-mono font-bold text-[#171717]">{ord.orderNumber}</td>
                    <td className="p-3.5">
                      <span className="font-bold text-[#171717] block">{ord.customerName || (lang === "so" ? "Macaamiil" : "Customer")}</span>
                      <span className="text-[11px] text-[#6B7280]">{ord.branchName}</span>
                    </td>
                    <td className="p-3.5 text-[#171717]">{ord.itemsLabel}</td>
                    <td className="p-3.5 font-bold">
                      <span className="text-[#171717]">${ord.total.toFixed(2)}</span>{" "}
                      <span className="text-[#34BF87] text-[11px]">(${ord.vendorNet.toFixed(2)} {lang === "so" ? "saafi" : "net"})</span>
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
                        <span className="mt-1 block text-[10px] font-bold text-[#FE974A]">
                          {lang === "so" ? "Baaqasho la codsaday" : "Cancellation requested"}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-[#6B7280]">{ord.deliveryMethod}</td>
                    <td className="p-3.5 text-right space-x-2">
                      {canReviewCancellations && ord.cancellationRequestedAt && (
                        <>
                          <button
                            onClick={() => void handleCancellationReview(ord.id, "approve")}
                            className="rounded-lg bg-[#34BF87] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#34BF87] transition"
                          >
                            {lang === "so" ? "Oggolow" : "Approve cancel"}
                          </button>
                          <button
                            onClick={() => void handleCancellationReview(ord.id, "reject")}
                            className="rounded-lg border border-[#CCCBD0] px-2.5 py-1.5 text-xs font-bold hover:bg-[#F4F5F7] transition"
                          >
                            {lang === "so" ? "Diid" : "Reject"}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        aria-expanded={expandedOrderId === ord.id}
                        onClick={() =>
                          setExpandedOrderId((current) => (current === ord.id ? null : ord.id))
                        }
                        className="rounded-lg border border-[#CCCBD0] px-3 py-1.5 text-xs font-bold text-[#03045E] hover:bg-[#EFF4FF] transition"
                      >
                        {lang === "so" ? "Diiwaanka" : "Timeline"}
                      </button>
                      {canProcessOrders && ord.status === "Paid" ? (
                        <button
                          onClick={() => handleAdvanceOrderStatus(ord.id, "Processing")}
                          className="px-3 py-1.5 bg-[#FE974A] hover:bg-[#FE974A] text-white font-bold rounded-lg text-xs transition"
                        >
                          {lang === "so" ? "Bilow Xiridda" : "Start Packing"}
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
                          {lang === "so" ? "Diyaar u ah Gaarsiiyaha" : "Mark Ready for Courier"}
                        </button>
                      ) : (
                        <span className="text-xs text-[#6B7280] font-bold">
                          {lang === "so" ? "Sugaya Qaadista" : "Awaiting Pickup"}
                        </span>
                      )}
                    </td>
                  </tr>
                  {expandedOrderId === ord.id && (
                    <tr>
                      <td colSpan={7} className="bg-[#F4F5F7] p-4">
                        <p className="mb-2 text-xs font-bold text-[#171717]">
                          {lang === "so" ? "Diiwaanka socodka dalabka" : "Order timeline"}
                        </p>
                        <ol className="space-y-2">
                          {ord.statusHistory.map((entry, index) => (
                            <li
                              key={`${entry.status}-${entry.createdAt}-${index}`}
                              className="text-xs text-[#6B7280]"
                            >
                              <span className="font-bold text-[#171717]">{entry.status}</span> ·{" "}
                              {new Date(entry.createdAt).toLocaleString()} ·{" "}
                              {entry.note || (lang === "so" ? "Xaaladda waa la beddelay" : "Status updated")}
                            </li>
                          ))}
                          {ord.statusHistory.length === 0 && (
                            <li className="text-xs text-[#6B7280]">
                              {lang === "so" ? "Taariikh xaaladeed lama hayo." : "No status history is available."}
                            </li>
                          )}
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
          <div className="flex items-center justify-between text-sm pt-4 border-t border-[#CCCBD0]/40">
            <span className="text-[#6B7280]">
              {lang === "so" ? `Bogga ${page} ee ${pageCount}` : `Page ${page} of ${pageCount}`}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-[#CCCBD0] px-3 py-1.5 text-xs font-bold disabled:opacity-50"
              >
                {lang === "so" ? "Hore" : "Previous"}
              </button>
              <button
                disabled={page >= pageCount}
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                className="rounded-lg border border-[#CCCBD0] px-3 py-1.5 text-xs font-bold disabled:opacity-50"
              >
                {lang === "so" ? "Xiga" : "Next"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

