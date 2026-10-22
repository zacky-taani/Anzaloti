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
  const [actionType, setActionType] = useState<"approve" | "reject" | "suspend" | "request-docs" | "view-docs" | null>(null);
  const [actionReason, setActionReason] = useState("");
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
    } else if (actionType === "request-docs") {
      endpoint = `/api/admin/shops/${selectedShop.id}/request-docs`;
      bodyData = { reason: actionReason || "Updated trade license required", deadlineDays: 7 };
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
          <h1 className="text-2xl sm:text-3xl font-black text-[#02061D] tracking-tight">
            Shop Lifecycle & KYC Applications
          </h1>
          <p className="text-xs sm:text-sm text-[#6F767E] mt-1">
            Review merchant documents, grant selling privileges, and enforce compliance policies
          </p>
        </div>

        <button
          onClick={fetchShops}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E6E8EC] text-xs font-bold text-[#02061D] hover:bg-gray-50 transition shadow-sm self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Metric Cards (from anzaloti-light-full-sidebar.jpg design) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#E6E8EC] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6F767E] uppercase">Total Shops</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#3B59E4] text-[10px] font-bold">All</span>
          </div>
          <div className="text-3xl font-black text-[#02061D] mt-3">{shops.length}</div>
        </div>

        <div className="p-5 bg-white border border-[#E6E8EC] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6F767E] uppercase">Pending KYC</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-[#FE974A] text-[10px] font-bold">Action Needed</span>
          </div>
          <div className="text-3xl font-black text-[#FE974A] mt-3">{pendingCount}</div>
        </div>

        <div className="p-5 bg-white border border-[#E6E8EC] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6F767E] uppercase">Approved Active</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#34BF87] text-[10px] font-bold">Verified</span>
          </div>
          <div className="text-3xl font-black text-[#34BF87] mt-3">{approvedCount}</div>
        </div>

        <div className="p-5 bg-white border border-[#E6E8EC] rounded-[18px] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6F767E] uppercase">Rejected / Cooldown</span>
            <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#FF4747] text-[10px] font-bold">7-Day</span>
          </div>
          <div className="text-3xl font-black text-[#FF4747] mt-3">{rejectedCount}</div>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6F767E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by shop name, email, or phone..."
            className="w-full h-11 pl-10 pr-4 text-xs bg-white border border-[#E6E8EC] rounded-xl outline-none focus:border-[#3B59E4]"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-white border border-[#E6E8EC] rounded-xl overflow-x-auto text-xs font-bold">
          {["ALL", "Pending", "Approved", "Rejected", "Suspended"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                statusFilter === status
                  ? "bg-[#3B59E4] text-white shadow-sm"
                  : "text-[#6F767E] hover:text-[#02061D]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Shops Table */}
      <div className="bg-white rounded-[18px] border border-[#E6E8EC] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F5F7] text-[#6F767E] font-bold uppercase tracking-wider border-b border-[#E6E8EC]">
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
            <tbody className="divide-y divide-[#E6E8EC]">
              {filteredShops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#6F767E]">
                    No shops found in this category.
                  </td>
                </tr>
              ) : (
                filteredShops.map((shop) => {
                  const latestApp = shop.applications[0];
                  const docsCount = latestApp?.documents?.length || 0;

                  return (
                    <tr key={shop.id} className="hover:bg-[#F9FAFB] transition">
                      {/* Shop Name */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-sm text-[#02061D]">{shop.name}</div>
                        <div className="text-[11px] text-[#6F767E] font-mono mt-0.5">/{shop.slug}</div>
                      </td>

                      {/* Plan */}
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-[#F4F6FA] text-[#02061D] font-bold border border-[#ECECEC]">
                          {shop.plan}
                        </span>
                      </td>

                      {/* Contact */}
                      <td className="py-4 px-4">
                        <div className="text-[#02061D] font-medium">{shop.email}</div>
                        <div className="text-[#6F767E]">{shop.phone}</div>
                      </td>

                      {/* Status Pill */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-bold text-[11px] ${
                            shop.status === "Approved"
                              ? "bg-emerald-50 text-[#34BF87]"
                              : shop.status === "Pending"
                              ? "bg-amber-50 text-[#FE974A]"
                              : shop.status === "Rejected"
                              ? "bg-red-50 text-[#FF4747]"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {shop.status}
                        </span>
                        {shop.rejectedAt && (
                          <div className="text-[10px] text-[#FF4747] mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> 7-Day Cooldown
                          </div>
                        )}
                      </td>

                      {/* Attempt */}
                      <td className="py-4 px-4 font-bold text-[#02061D]">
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
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-[#3B59E4] font-bold hover:bg-blue-100 transition"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{docsCount} Files</span>
                          </button>
                        ) : (
                          <span className="text-[#6F767E]">No files</span>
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
                                className="px-3 py-1.5 rounded-lg bg-[#34BF87] text-white font-bold hover:bg-[#2CA874] transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedShop(shop);
                                  setActionType("reject");
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#FF4747] text-white font-bold hover:bg-[#E03E3E] transition"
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
                              className="px-3 py-1.5 rounded-lg bg-gray-100 text-[#02061D] font-bold hover:bg-gray-200 transition"
                            >
                              Suspend
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setSelectedShop(shop);
                              setActionType("request-docs");
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[#E6E8EC] text-[#6F767E] font-bold hover:text-[#02061D] transition"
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
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#E6E8EC]">
            {/* View Docs Modal */}
            {actionType === "view-docs" ? (
              <div>
                <h3 className="text-lg font-black text-[#02061D] mb-2">
                  KYC Documents: {selectedShop.name}
                </h3>
                <div className="space-y-3 my-4 max-h-[300px] overflow-y-auto">
                  {selectedShop.applications[0]?.documents?.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-[#E6E8EC] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[#3B59E4]" />
                        <div>
                          <strong className="text-xs text-[#02061D] block">{doc.documentType}</strong>
                          <span className="text-[10px] text-[#6F767E]">{doc.fileName}</span>
                        </div>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-[#3B59E4] hover:underline"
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
                    className="px-5 py-2.5 rounded-xl border border-[#E6E8EC] text-xs font-bold text-[#02061D]"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* Action Execution Prompt (Approve / Reject / Suspend / Request Docs) */
              <div>
                <h3 className="text-lg font-black text-[#02061D]">
                  {actionType === "approve"
                    ? `Approve Shop: ${selectedShop.name}`
                    : actionType === "reject"
                    ? `Reject Application: ${selectedShop.name}`
                    : actionType === "suspend"
                    ? `Suspend Shop: ${selectedShop.name}`
                    : `Request Extra Documents from: ${selectedShop.name}`}
                </h3>

                <p className="text-xs text-[#6F767E] mt-1 leading-relaxed">
                  {actionType === "approve"
                    ? "This will activate the shop immediately, notify the merchant, and unlock product creation."
                    : actionType === "reject"
                    ? "This initiates the 7-day cooldown before the applicant can submit their next attempt."
                    : actionType === "suspend"
                    ? "The shop will be hidden from customer checkouts while keeping the vendor portal accessible."
                    : "Send a formal compliance request with a 7-day countdown deadline."}
                </p>

                {(actionType === "reject" || actionType === "request-docs") && (
                  <div className="my-4">
                    <label className="block text-xs font-bold text-[#02061D] uppercase mb-1">
                      Reason / Instructions *
                    </label>
                    <textarea
                      rows={3}
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="Specify the reason or missing documents..."
                      className="w-full p-3 text-xs border border-[#E6E8EC] rounded-xl outline-none focus:border-[#3B59E4]"
                    />
                  </div>
                )}

                {actionMessage && (
                  <div
                    className={`p-3 rounded-xl text-xs mb-4 ${
                      actionMessage.type === "success"
                        ? "bg-emerald-50 text-[#34BF87]"
                        : "bg-red-50 text-[#FF4747]"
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
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#E6E8EC] text-xs font-bold text-[#6F767E] hover:text-[#02061D]"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={actionLoading}
                    onClick={handleExecuteAction}
                    className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 ${
                      actionType === "approve"
                        ? "bg-[#34BF87] hover:bg-[#2CA874]"
                        : actionType === "reject"
                        ? "bg-[#FF4747] hover:bg-[#E03E3E]"
                        : "bg-[#3B59E4] hover:bg-[#2F47B8]"
                    }`}
                  >
                    {actionLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Confirm</span>}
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
