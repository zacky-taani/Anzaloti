"use client";

import { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  RefreshCw,
  Clock,
  Phone,
  FileText,
  DollarSign,
  Eye,
} from "lucide-react";

interface PaymentReq {
  id: string;
  orderId: string;
  orderNumber: string;
  method: string;
  merchantNumber: string;
  referenceCode: string;
  amount: number;
  senderPhone?: string;
  screenshotUrl?: string;
  status: string;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  submittedAt: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Modal States
  const [selectedReq, setSelectedReq] = useState<PaymentReq | null>(null);
  const [modalMode, setModalMode] = useState<"confirm" | "reject" | null>(null);
  const [receiptId, setReceiptId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    fetchPayments();
  }, [filter]);

  async function fetchPayments() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/payments?status=${filter}`);
      const data = await res.json();
      if (data.success) {
        setPayments(data.payments || []);
      } else {
        // Fallback demo data if DB is empty
        setupDemoPayments();
      }
    } catch {
      setupDemoPayments();
    } finally {
      setLoading(false);
    }
  }

  function setupDemoPayments() {
    setPayments([
      {
        id: "pay_req_1",
        orderId: "ord_demo_1",
        orderNumber: "ANZ-ORD-DEMO-9921",
        method: "EVCPlus",
        merchantNumber: "615998877",
        referenceCode: "TXN-884920",
        amount: 17.5,
        senderPhone: "+252 61 511 2233",
        status: "Pending",
        submittedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      },
      {
        id: "pay_req_2",
        orderId: "ord_demo_2",
        orderNumber: "ANZ-ORD-DEMO-8812",
        method: "ZAAD",
        merchantNumber: "555223344",
        referenceCode: "ZAAD-991204",
        amount: 34.0,
        senderPhone: "+252 63 440 1199",
        status: "Confirmed",
        reviewedBy: "admin_user",
        reviewedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        submittedAt: new Date(Date.now() - 7200 * 1000).toISOString(),
      },
    ]);
  }

  async function handleVerifyAction(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReq || !modalMode) return;

    setProcessing(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/payments/${selectedReq.id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: modalMode,
          receiptId: modalMode === "confirm" ? receiptId : undefined,
          rejectionReason: modalMode === "reject" ? rejectionReason : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Action failed");
      }

      setFeedback({
        type: "success",
        msg:
          modalMode === "confirm"
            ? "Payment verified! Order marked as Paid and commissions calculated."
            : "Payment rejected. Order cancelled and inventory reservations released.",
      });

      setModalMode(null);
      setSelectedReq(null);
      setReceiptId("");
      setRejectionReason("");
      fetchPayments();
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message || "Failed to process verification" });
    } finally {
      setProcessing(false);
    }
  }

  const filteredPayments = payments.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.orderNumber?.toLowerCase().includes(q) ||
      p.referenceCode?.toLowerCase().includes(q) ||
      p.senderPhone?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 sm:p-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#171717] flex items-center gap-3">
            <CreditCard className="w-7 h-7 text-[#2F4EFF]" />
            Manual Payment Verification Queue
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Review customer EVC Plus, ZAAD, and SAHAL mobile payments and confirm merchant receipts
          </p>
        </div>

        <button
          onClick={fetchPayments}
          className="p-2.5 bg-white border border-[#CCCBD0] rounded-xl hover:bg-gray-50 text-[#171717] transition flex items-center gap-2 text-xs font-bold shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-[#2F4EFF]" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-[#ECFFEC] border-[#34BF87]/40 text-[#34BF87]"
              : "bg-red-50 border-red-200 text-[#FF4747]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#CCCBD0]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-2 bg-[#F4F5F7] px-3 py-2 rounded-xl border border-[#CCCBD0]/60 flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6B7280]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, reference code, phone..."
            className="w-full bg-transparent text-xs text-[#171717] outline-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <Filter className="w-4 h-4 text-[#6B7280]" />
          <span className="text-[#6B7280]">Status:</span>
          {["all", "Pending", "Confirmed", "Rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl transition ${
                filter === st
                  ? "bg-[#2F4EFF] text-white font-bold"
                  : "bg-[#F4F5F7] text-[#171717] hover:bg-gray-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#2F4EFF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span className="text-xs text-[#6B7280]">Loading payment queue...</span>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-12 text-center text-[#6B7280] text-xs">
            No payment requests found matching the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F5F7] border-b border-[#CCCBD0]/60 text-[#6B7280] uppercase tracking-wider font-bold">
                  <th className="p-4">Order #</th>
                  <th className="p-4">Method & Merchant</th>
                  <th className="p-4">Sender Phone</th>
                  <th className="p-4">Reference Code</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/70 transition">
                    <td className="p-4 font-mono font-bold text-[#171717]">{p.orderNumber}</td>
                    <td className="p-4">
                      <span className="font-bold text-[#171717] block">{p.method}</span>
                      <span className="text-[11px] text-[#6B7280]">Merchant: {p.merchantNumber}</span>
                    </td>
                    <td className="p-4 font-mono text-[#171717]">{p.senderPhone || "N/A"}</td>
                    <td className="p-4">
                      <span className="bg-[#F4F5F7] border border-[#CCCBD0] px-2 py-1 rounded-md font-mono font-bold text-[#171717]">
                        {p.referenceCode}
                      </span>
                    </td>
                    <td className="p-4 font-black text-sm text-[#2F4EFF]">${p.amount.toFixed(2)}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          p.status === "Confirmed"
                            ? "bg-[#ECFFEC] text-[#34BF87]"
                            : p.status === "Rejected"
                            ? "bg-red-50 text-[#FF4747]"
                            : "bg-[#FFF8EB] text-[#FE974A]"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-[#6B7280] text-[11px]">
                      {new Date(p.submittedAt).toLocaleTimeString()}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {p.status === "Pending" ? (
                        <>
                          <button
                            onClick={() => {
                              setSelectedReq(p);
                              setModalMode("confirm");
                              setReceiptId(p.referenceCode);
                            }}
                            className="px-3 py-1.5 bg-[#34BF87] hover:bg-[#2fa373] text-white font-bold rounded-lg text-xs transition shadow-xs"
                          >
                            Verify
                          </button>
                          <button
                            onClick={() => {
                              setSelectedReq(p);
                              setModalMode("reject");
                            }}
                            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#FF4747] font-bold rounded-lg text-xs transition"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-[#6B7280]">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VERIFY / REJECT MODAL */}
      {modalMode && selectedReq && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#CCCBD0]">
            <h3 className="text-lg font-black text-[#171717] mb-1">
              {modalMode === "confirm" ? "Confirm Payment Receipt" : "Reject Payment Request"}
            </h3>
            <p className="text-xs text-[#6B7280] mb-4">
              Order: <strong className="text-[#171717]">{selectedReq.orderNumber}</strong> • Amount:{" "}
              <strong className="text-[#2F4EFF]">${selectedReq.amount.toFixed(2)}</strong>
            </p>

            <form onSubmit={handleVerifyAction} className="space-y-4">
              {modalMode === "confirm" ? (
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    Official Merchant Receipt / WaafiPay Transaction ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={receiptId}
                    onChange={(e) => setReceiptId(e.target.value)}
                    placeholder="Enter external merchant portal confirmation code"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-mono outline-none focus:border-[#2F4EFF]"
                  />
                  <span className="text-[11px] text-[#6B7280] mt-1 block">
                    Confirming will transition the order to <strong>Paid</strong>, calculate 3% product + 2% delivery commission, and credit vendor net payout.
                  </span>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    Rejection Reason *
                  </label>
                  <input
                    type="text"
                    required
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="e.g. Reference code not found in Hormuud merchant portal"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] text-xs outline-none focus:border-[#2F4EFF]"
                  />
                  <span className="text-[11px] text-[#6B7280] mt-1 block">
                    Rejecting will cancel the order and immediately release reserved inventory stock.
                  </span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setModalMode(null);
                    setSelectedReq(null);
                  }}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 font-bold rounded-xl text-xs text-[#171717] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className={`flex-1 py-2.5 font-bold rounded-xl text-xs text-white transition ${
                    modalMode === "confirm"
                      ? "bg-[#34BF87] hover:bg-[#2fa373]"
                      : "bg-[#FF4747] hover:bg-red-600"
                  }`}
                >
                  {processing ? "Processing..." : modalMode === "confirm" ? "Confirm & Mark Paid" : "Reject & Release Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
