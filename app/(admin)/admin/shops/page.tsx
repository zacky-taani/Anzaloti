"use client";

import { useState, useEffect } from "react";
import {
  Store,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Clock,
  Shield,
  Ban,
  Calendar,
} from "lucide-react";

interface ShopDoc {
  id: string;
  documentType: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
}

interface ShopApp {
  id: string;
  attemptNumber: number;
  status: string;
  rejectionReason?: string;
  rejectedAt?: string;
  submittedAt: string;
  documents: ShopDoc[];
}

interface ShopItem {
  id: string;
  name: string;
  slug: string;
  status: string;
  plan: string;
  phone: string;
  email: string;
  attemptCount: number;
  rejectionReason?: string;
  rejectedAt?: string;
  createdAt: string;
  applications: ShopApp[];
}

export default function AdminShopsPage() {
  const [shops, setShops] = useState<ShopItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal States
  const [selectedShop, setSelectedShop] = useState<ShopItem | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | "suspend" | "close" | "request-docs" | "view-docs" | null>(null);
  const [actionReason, setActionReason] = useState("");
  const [actionDeadline, setActionDeadline] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0]; // YYYY-MM-DD default 7 days
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchShops = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/shops");
      const data = await res.json();
      if (data.success) {
        setShops(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  // Filtered Shops
  const filteredShops = shops.filter((shop) => {
    const matchesStatus = statusFilter === "ALL" || shop.status === statusFilter;
    const matchesSearch =
      shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shop.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shop.phone.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  // Action Handler
  const handleExecuteAction = async () => {
    if (!selectedShop || !actionType) return;
    setActionLoading(true);
    setActionMessage(null);

    let endpoint = "";
    let bodyData: Record<string, unknown> = {};

    if (actionType === "approve") {
      endpoint = `/api/admin/shops/${selectedShop.id}/approve`;
    } else if (actionType === "reject") {
      endpoint = `/api/admin/shops/${selectedShop.id}/reject`;
      bodyData = { reason: actionReason || "Documentation does not meet platform criteria" };
    } else if (actionType === "suspend") {
      endpoint = `/api/admin/shops/${selectedShop.id}/suspend`;
    } else if (actionType === "close") {
      endpoint = `/api/admin/shops/${selectedShop.id}/close`;
      bodyData = { reason: actionReason };
    } else if (actionType === "request-docs") {
      endpoint = `/api/admin/shops/${selectedShop.id}/request-docs`;
      const deadlineIso = new Date(actionDeadline).toISOString();
      bodyData = { reason: actionReason || "Updated trade license required", deadline: deadlineIso };
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setActionMessage({ type: "error", text: data.error || "Action failed." });
        setActionLoading(false);
        return;
      }

      setActionMessage({ type: "success", text: data.message });
      setTimeout(() => {
        setActionType(null);
        setSelectedShop(null);
        setActionReason("");
        const d = new Date(); d.setDate(d.getDate() + 7);
        setActionDeadline(d.toISOString().split("T")[0]);
        fetchShops();
      }, 1200);
    } catch {
      setActionMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setActionLoading(false);
    }
  };

  // Metrics
  const pendingCount = shops.filter((s) => s.status === "Pending").length;
  const approvedCount = shops.filter((s) => s.status === "Approved").length;
  const rejectedCount = shops.filter((s) => s.status === "Rejected").length;

  return (
    <div className="space-y-8 font-sans">
      {/* Title & Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
            Shop Lifecycle & KYC Applications
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Review merchant documents, grant selling privileges, and enforce compliance policies
          </p>
        </div>

        <button
          onClick={fetchShops}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#CCCBD0] text-xs font-bold text-[#171717] hover:bg-[#F4F5F7] transition shadow-sm self-start"
        >
          <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Metric Cards (from anzaloti-light-full-sidebar.jpg design) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B7280] uppercase">Total Shops</span>
            <span className="px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#03045E] text-[10px] font-bold">All</span>
          </div>
          <div className="text-3xl font-black text-[#171717] mt-3">{shops.length}</div>
        </div>

        <div className="p-5 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B7280] uppercase">Pending KYC</span>
            <span className="px-2 py-0.5 rounded-full bg-[rgba(254,151,74,0.12)] text-[#FE974A] text-[10px] font-bold">Action Needed</span>
          </div>
          <div className="text-3xl font-black text-[#FE974A] mt-3">{pendingCount}</div>
        </div>

        <div className="p-5 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B7280] uppercase">Approved Active</span>
            <span className="px-2 py-0.5 rounded-full bg-[rgba(52,191,135,0.12)] text-[#34BF87] text-[10px] font-bold">Verified</span>
          </div>
          <div className="text-3xl font-black text-[#34BF87] mt-3">{approvedCount}</div>
        </div>

        <div className="p-5 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B7280] uppercase">Rejected / Cooldown</span>
            <span className="px-2 py-0.5 rounded-full bg-[rgba(255,71,71,0.12)] text-[#FF4747] text-[10px] font-bold">7-Day</span>
          </div>
          <div className="text-3xl font-black text-[#FF4747] mt-3">{rejectedCount}</div>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by shop name, email, or phone..."
            className="w-full h-11 pl-10 pr-4 text-xs bg-white border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-white border border-[#CCCBD0] rounded-xl overflow-x-auto text-xs font-bold">
          {["ALL", "Pending", "Approved", "Rejected", "Suspended"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                statusFilter === status
                  ? "bg-[#03045E] text-white shadow-sm"
                  : "text-[#6B7280] hover:text-[#171717]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Shops Table */}
      <div className="bg-white rounded-[18px] border border-[#CCCBD0] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F5F7] text-[#6B7280] font-bold uppercase tracking-wider border-b border-[#CCCBD0]">
              <tr>
                <th className="py-3.5 px-4">Shop & Slug</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Attempt</th>
                <th className="py-3.5 px-4">KYC Documents</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CCCBD0]">
              {filteredShops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#6B7280] dark:text-[#9A9FA5]">
                    No shops found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredShops.map((shop) => {
                  const latestApp = shop.applications[0];
                  const docsCount = latestApp?.documents?.length || 0;

                  return (
                    <tr key={shop.id} className="hover:bg-[#F4F5F7] transition">
                      {/* Shop Name */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-sm text-[#171717]">{shop.name}</div>
                        <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">/{shop.slug}</div>
                      </td>

                      {/* Plan */}
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-[#EFF4FF] text-[#171717] font-bold border border-[#CCCBD0]">
                          {shop.plan}
                        </span>
                      </td>

                      {/* Contact */}
                      <td className="py-4 px-4">
                        <div className="text-[#171717] font-medium">{shop.email}</div>
                        <div className="text-[#6B7280]">{shop.phone}</div>
                      </td>

                      {/* Status Pill */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-bold text-[11px] ${
                            shop.status === "Approved"
                              ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]"
                              : shop.status === "Pending"
                              ? "bg-[rgba(254,151,74,0.12)] text-[#FE974A]"
                              : shop.status === "Rejected"
                              ? "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
                              : "bg-[#F4F5F7] text-[#171717]"
                          }`}
                        >
                          {shop.status}
                        </span>
                        {shop.rejectedAt && (
                          <div className="text-[10px] text-[#FF4747] mt-1 flex items-center gap-1">
                            <Clock aria-hidden="true" className="w-[16px] h-[16px]" /> 7-Day Cooldown
                          </div>
                        )}
                      </td>

                      {/* Attempt */}
                      <td className="py-4 px-4 font-bold text-[#171717]">
                        #{shop.attemptCount} / 3
                      </td>

                      {/* KYC Docs */}
                      <td className="py-4 px-4">
                        {docsCount > 0 ? (
                          <button
                            onClick={() => {
                              setSelectedShop(shop);
                              setActionType("view-docs");
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EFF4FF] text-[#03045E] font-bold hover:bg-[#EFF4FF] transition"
                          >
                            <FileText aria-hidden="true" className="w-[16px] h-[16px]" />
                            <span>{docsCount} Files</span>
                          </button>
                        ) : (
                          <span className="text-[#6B7280]">No files</span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {shop.status === "Pending" && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedShop(shop);
                                  setActionType("approve");
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#34BF87] text-white font-bold hover:bg-[#34BF87] transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedShop(shop);
                                  setActionType("reject");
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#FF4747] text-white font-bold hover:bg-[#FF4747] transition"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {shop.status === "Approved" && (
                            <button
                              onClick={() => {
                                setSelectedShop(shop);
                                setActionType("suspend");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#F4F5F7] text-[#171717] font-bold hover:bg-[#CCCBD0] transition"
                            >
                              Suspend
                            </button>
                          )}
                          {["Approved", "Suspended"].includes(shop.status) && (
                            <button
                              onClick={() => {
                                setSelectedShop(shop);
                                setActionType("close");
                              }}
                              className="px-3 py-1.5 rounded-lg border border-[#FF4747]/30 text-[#FF4747] font-bold hover:bg-[rgba(255,71,71,0.12)] transition"
                            >
                              Close
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setSelectedShop(shop);
                              setActionType("request-docs");
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[#CCCBD0] text-[#6B7280] font-bold hover:text-[#171717] transition"
                            title="Request extra documents"
                          >
                            Doc Request
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation & Action Modal */}
      {actionType && selectedShop && (
        <div className="fixed inset-0 z-50 bg-[#171717]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#CCCBD0]">
            {/* View Docs Modal */}
            {actionType === "view-docs" ? (
              <div>
                <h3 className="text-lg font-black text-[#171717] mb-2">
                  KYC Documents: {selectedShop.name}
                </h3>
                <div className="space-y-3 my-4 max-h-[300px] overflow-y-auto">
                  {selectedShop.applications[0]?.documents?.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-[#CCCBD0] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <FileText aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)]" />
                        <div>
                          <strong className="text-xs text-[#171717] block">{doc.documentType}</strong>
                          <span className="text-[10px] text-[#6B7280]">{doc.fileName}</span>
                        </div>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-[#03045E] hover:underline"
                      >
                        Preview / Download
                      </a>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => {
                      setActionType(null);
                      setSelectedShop(null);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#171717]"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* Action Execution Prompt (Approve / Reject / Suspend / Request Docs) */
              <div>
                <h3 className="text-lg font-black text-[#171717]">
                  {actionType === "approve"
                    ? `Approve Shop: ${selectedShop.name}`
                    : actionType === "reject"
                    ? `Reject Application: ${selectedShop.name}`
                    : actionType === "suspend"
                    ? `Suspend Shop: ${selectedShop.name}`
                    : actionType === "close"
                    ? `Permanently close Shop: ${selectedShop.name}`
                    : `Request Extra Documents from: ${selectedShop.name}`}
                </h3>

                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  {actionType === "approve"
                    ? "This will activate the shop immediately, notify the merchant, and unlock product creation."
                    : actionType === "reject"
                    ? "This initiates the 7-day cooldown before the applicant can submit their next attempt."
                    : actionType === "suspend"
                    ? "The shop will be hidden from customer checkouts while keeping the vendor portal accessible."
                    : actionType === "close"
                    ? "This permanently closes the shop, removes it from sale, records the reason, and holds payout settlement for 30 days."
                    : "Send a formal compliance request with a 7-day countdown deadline."}
                </p>

                {(actionType === "reject" || actionType === "request-docs" || actionType === "close") && (
                  <div className="my-4 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                        {actionType === "close" ? "Closure reason *" : "Reason / Instructions *"}
                      </label>
                      <textarea
                        rows={3}
                        value={actionReason}
                        onChange={(e) => setActionReason(e.target.value)}
                        placeholder={actionType === "close" ? "Record the legal, fraud, or policy reason for closing this shop..." : "Specify the reason or missing documents..."}
                        required
                        className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]"
                      />
                    </div>
                    {actionType === "request-docs" && (
                      <div>
                        <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                          Deadline Date *
                        </label>
                        <input
                          type="date"
                          value={actionDeadline}
                          onChange={(e) => setActionDeadline(e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                          className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {actionMessage && (
                  <div
                    className={`p-3 rounded-xl text-xs mb-4 ${
                      actionMessage.type === "success"
                        ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]"
                        : "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
                    }`}
                  >
                    {actionMessage.text}
                  </div>
                )}

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => {
                      setActionType(null);
                      setSelectedShop(null);
                      setActionReason("");
                      const d = new Date(); d.setDate(d.getDate() + 7);
                      setActionDeadline(d.toISOString().split("T")[0]);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280] hover:text-[#171717]"
                  >
                    Cancel
                  </button>
                  <button aria-label="Confirm"
                    disabled={actionLoading || ((actionType === "reject" || actionType === "request-docs" || actionType === "close") && actionReason.trim().length < 5)}
                    onClick={handleExecuteAction}
                    className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 ${
                      actionType === "approve"
                        ? "bg-[#34BF87] hover:bg-[#34BF87]"
                        : actionType === "reject"
                        ? "bg-[#FF4747] hover:bg-[#FF4747]"
                        : "bg-[#03045E] hover:bg-[#020344]"
                    }`}
                  >
                    {actionLoading ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <span>Confirm</span>}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
