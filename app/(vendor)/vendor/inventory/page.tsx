"use client";

import { Boxes, ArrowLeftRight, ClipboardList, PackagePlus, ListOrdered, type LucideIcon, TriangleAlert, X, ChevronUp, ChevronDown, ChevronsUpDown, ArrowRight } from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";

type Tab = "stock" | "transfers" | "counts" | "restock" | "movements";

interface StockItem {
  id: string;
  productVariantId: string;
  branchId: string;
  quantity: number;
  reserved: number;
  inTransit: number;
  lowStockThreshold: number;
  allowBackorders: boolean;
  variant?: {
    id: string;
    sku: string;
    price: number;
    productId: string;
    productName: string;
  } | null;
  branch?: { id: string; name: string; branchCode: string } | null;
}

interface Transfer {
  id: string;
  shopId: string;
  sourceBranchId: string;
  destBranchId: string;
  status: string;
  requestedBy: string;
  items: { variantId: string; quantity: number; sku?: string }[];
  sourceBranch?: { name: string; branchCode: string };
  destBranch?: { name: string; branchCode: string };
  createdAt: string;
}

interface CountRecord {
  id: string;
  branchId: string;
  status: string;
  items: { variantId: string; expectedQty: number; actualQty: number; variance: number }[];
  branch?: { name: string };
  createdAt: string;
}

interface Movement {
  id: string;
  productVariantId: string;
  branchId: string;
  movementType: string;
  quantityBefore: number;
  quantityAfter: number;
  delta: number;
  reason?: string;
  createdAt: string;
}

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState<Tab>("stock");
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [counts, setCounts] = useState<CountRecord[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);

  // Search & Sorting state for stock levels (Phase 13.4)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [sortField, setSortField] = useState<
    "productName" | "sku" | "branch" | "quantity" | "reserved" | "inTransit" | "threshold" | "status"
  >("productName");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (
    field: "productName" | "sku" | "branch" | "quantity" | "reserved" | "inTransit" | "threshold" | "status"
  ) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  function renderSortIcon(field: typeof sortField) {
    const Icon = field !== sortField
      ? ChevronsUpDown
      : sortDirection === "asc" ? ChevronUp : ChevronDown;
    return <Icon size={16} aria-hidden="true" className="inline-block align-text-bottom" />;
  }

  const branchesList = useMemo(() => {
    const map = new Map<string, { id: string; name: string; branchCode: string }>();
    for (const item of stockItems) {
      if (item.branch && !map.has(item.branch.id)) {
        map.set(item.branch.id, item.branch);
      }
    }
    return Array.from(map.values());
  }, [stockItems]);

  const filteredAndSortedStockItems = useMemo(() => {
    return stockItems
      .filter((item) => {
        if (selectedBranch !== "all" && item.branchId !== selectedBranch) {
          return false;
        }
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase().trim();
        const prodName = (item.variant?.productName || "").toLowerCase();
        const sku = (item.variant?.sku || "").toLowerCase();
        const bName = (item.branch?.name || "").toLowerCase();
        const bCode = (item.branch?.branchCode || "").toLowerCase();
        return (
          prodName.includes(q) ||
          sku.includes(q) ||
          bName.includes(q) ||
          bCode.includes(q)
        );
      })
      .sort((a, b) => {
        let valA: string | number = "";
        let valB: string | number = "";

        switch (sortField) {
          case "productName":
            valA = (a.variant?.productName || "").toLowerCase();
            valB = (b.variant?.productName || "").toLowerCase();
            break;
          case "sku":
            valA = (a.variant?.sku || "").toLowerCase();
            valB = (b.variant?.sku || "").toLowerCase();
            break;
          case "branch":
            valA = (a.branch?.name || "").toLowerCase();
            valB = (b.branch?.name || "").toLowerCase();
            break;
          case "quantity":
            valA = a.quantity;
            valB = b.quantity;
            break;
          case "reserved":
            valA = a.reserved;
            valB = b.reserved;
            break;
          case "inTransit":
            valA = a.inTransit;
            valB = b.inTransit;
            break;
          case "threshold":
            valA = a.lowStockThreshold;
            valB = b.lowStockThreshold;
            break;
          case "status":
            valA = a.quantity <= a.lowStockThreshold ? 0 : 1;
            valB = b.quantity <= b.lowStockThreshold ? 0 : 1;
            break;
        }

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
  }, [stockItems, searchQuery, selectedBranch, sortField, sortDirection]);

  // Transfer form state
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [transferForm, setTransferForm] = useState({
    sourceBranchId: "",
    destBranchId: "",
    items: [{ variantId: "", quantity: 1, sku: "" }],
    notes: "",
  });

  // Restock form state
  const [restockForm, setRestockForm] = useState({
    branchId: "",
    productVariantId: "",
    quantity: 1,
    supplier: "",
    notes: "",
  });

  const fetchStockLevels = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (lowStockOnly) params.set("lowStock", "true");
      const res = await fetch(`/api/vendor/inventory?${params}`);
      const data = await res.json();
      if (res.ok) {
        setStockItems(data.stockLevels || []);
        setLowStockCount(data.lowStockCount || 0);
      } else {
        setError(data.error || "Failed to load stock levels");
      }
    } catch {
      setError("Network error");
    }
    setLoading(false);
  }, [lowStockOnly]);

  const fetchTransfers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vendor/inventory/transfers");
      const data = await res.json();
      if (res.ok) setTransfers(data.transfers || []);
    } catch {
      setError("Failed to load transfers");
    }
    setLoading(false);
  }, []);

  const fetchCounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vendor/inventory/counts");
      const data = await res.json();
      if (res.ok) setCounts(data.counts || []);
    } catch {
      setError("Failed to load counts");
    }
    setLoading(false);
  }, []);

  const fetchMovements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vendor/inventory/movements");
      const data = await res.json();
      if (res.ok) setMovements(data.movements || []);
    } catch {
      setError("Failed to load movements");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (activeTab === "stock") fetchStockLevels();
    if (activeTab === "transfers") fetchTransfers();
    if (activeTab === "counts") fetchCounts();
    if (activeTab === "movements") fetchMovements();
  }, [activeTab, lowStockOnly, fetchStockLevels, fetchTransfers, fetchCounts, fetchMovements]);

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/vendor/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restock", ...restockForm }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Restock successful!");
        setRestockForm({ branchId: "", productVariantId: "", quantity: 1, supplier: "", notes: "" });
        fetchStockLevels();
      } else {
        setError(data.error || "Restock failed");
      }
    } catch {
      setError("Network error");
    }
  };

  const handleCreateTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/vendor/inventory/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(transferForm),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Transfer request created!");
        setShowTransferForm(false);
        setTransferForm({
          sourceBranchId: "",
          destBranchId: "",
          items: [{ variantId: "", quantity: 1, sku: "" }],
          notes: "",
        });
        fetchTransfers();
      } else {
        setError(data.error || "Transfer creation failed");
      }
    } catch {
      setError("Network error");
    }
  };

  const handleTransferAction = async (transferId: string, action: string) => {
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/vendor/inventory/transfers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transferId, action }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message);
        fetchTransfers();
      } else {
        setError(data.error || "Action failed");
      }
    } catch {
      setError("Network error");
    }
  };

  const handleCountAction = async (countId: string, action: string) => {
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/vendor/inventory/counts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countId, action }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message);
        fetchCounts();
      } else {
        setError(data.error || "Action failed");
      }
    } catch {
      setError("Network error");
    }
  };

  const tabs: { key: Tab; label: string; Icon: LucideIcon }[] = [
    { key: "stock", label: "Stock Levels", Icon: Boxes },
    { key: "transfers", label: "Transfers", Icon: ArrowLeftRight },
    { key: "counts", label: "Physical Counts", Icon: ClipboardList },
    { key: "restock", label: "Restock", Icon: PackagePlus },
    { key: "movements", label: "Movement Log", Icon: ListOrdered },
  ];

  const statusColor = (status: string) => {
    const map: Record<string, string> = {
      Requested: "bg-[rgba(254,151,74,0.12)] text-[#FE974A]",
      Approved: "bg-[#EFF4FF] text-[#03045E]",
      Dispatched: "bg-[#E1EAFF] text-[#03045E]",
      Received: "bg-[rgba(52,191,135,0.12)] text-[#34BF87]",
      Cancelled: "bg-[rgba(255,71,71,0.12)] text-[#FF4747]",
      Draft: "bg-[#F4F5F7] text-[#6B7280]",
      PendingApproval: "bg-[rgba(254,151,74,0.12)] text-[#FE974A]",
      Applied: "bg-[rgba(52,191,135,0.12)] text-[#34BF87]",
    };
    return map[status] || "bg-[#F4F5F7] text-[#6B7280]";
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#171717] dark:text-white">
            <Boxes size={24} aria-hidden="true" className="inline-block align-middle" /> Inventory Management
          </h1>
          <p className="text-[#6B7280] mt-1">
            Maaraynta alaabta / Manage stock levels, transfers, and counting
          </p>
          {lowStockCount > 0 && (
            <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 rounded-lg">
              <span className="text-[#FF4747] dark:text-[#FF4747] font-semibold">
                <TriangleAlert size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {lowStockCount} item{lowStockCount !== 1 ? "s" : ""} below low-stock threshold
              </span>
            </div>
          )}
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-4 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 rounded-xl text-[#FF4747] dark:text-[#FF4747]">
            {error}
            <button aria-label="Dismiss message"
              onClick={() => setError("")}
              className="ml-3 text-[#FF4747] hover:text-[#FF4747] font-bold"
            >
              <X size={16} aria-hidden="true" className="inline-block align-text-bottom" />
            </button>
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] border border-[#34BF87]/30 dark:border-[#34BF87]/40 rounded-xl text-[#34BF87] dark:text-[#34BF87]">
            {success}
            <button aria-label="Dismiss message"
              onClick={() => setSuccess("")}
              className="ml-3 text-[#34BF87] hover:text-[#34BF87] font-bold"
            >
              <X size={16} aria-hidden="true" className="inline-block align-text-bottom" />
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-[#03045E] text-white shadow-md"
                  : "bg-white dark:bg-[#242424] text-[#3D3D3D] dark:text-[#CCCBD0] hover:bg-[#EFF4FF] dark:hover:bg-[#3D3D3D] border border-[#CCCBD0] dark:border-[#3D3D3D]"
              }`}
            >
              <tab.Icon size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {tab.label}
            </button>
          ))}
        </div>

        {/* ── Stock Levels Tab ────────────────────────────────────── */}
        {activeTab === "stock" && (
          <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#CCCBD0] dark:border-[#3D3D3D] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#171717] dark:text-white">
                    Stock Levels by Branch
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    Search and sort real-time inventory across all branch locations
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={lowStockOnly}
                    onChange={(e) => setLowStockOnly(e.target.checked)}
                    className="rounded border-[#CCCBD0] text-[#03045E] focus:ring-[#03045E]"
                  />
                  <span className="text-[#6B7280] dark:text-[#CCCBD0]">Low stock only ({lowStockCount})</span>
                </label>
              </div>

              {/* Search & Branch Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by product name, SKU, or branch..."
                    className="w-full px-4 py-2 text-sm rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-transparent text-[#171717] dark:text-white focus:outline-none focus:border-[#03045E]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-2.5 text-xs text-[#6B7280] hover:text-[#171717] dark:hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="sm:w-64">
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:outline-none focus:border-[#03045E]"
                  >
                    <option value="all">All Branches</option>
                    {branchesList.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.branchCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-[#6B7280]">Loading…</div>
            ) : stockItems.length === 0 ? (
              <div className="p-12 text-center text-[#6B7280]">
                No stock records found. Add products and initialize stock levels.
              </div>
            ) : filteredAndSortedStockItems.length === 0 ? (
              <div className="p-12 text-center text-[#6B7280]">
                No stock items match your search or filter criteria.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#EFF4FF] dark:bg-black">
                    <tr>
                      <th
                        onClick={() => handleSort("productName")}
                        className="px-6 py-3 text-left font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        Product {renderSortIcon("productName")}
                      </th>
                      <th
                        onClick={() => handleSort("sku")}
                        className="px-6 py-3 text-left font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        SKU {renderSortIcon("sku")}
                      </th>
                      <th
                        onClick={() => handleSort("branch")}
                        className="px-6 py-3 text-left font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        Branch {renderSortIcon("branch")}
                      </th>
                      <th
                        onClick={() => handleSort("quantity")}
                        className="px-6 py-3 text-right font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        Available {renderSortIcon("quantity")}
                      </th>
                      <th
                        onClick={() => handleSort("reserved")}
                        className="px-6 py-3 text-right font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        Reserved {renderSortIcon("reserved")}
                      </th>
                      <th
                        onClick={() => handleSort("inTransit")}
                        className="px-6 py-3 text-right font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        In Transit {renderSortIcon("inTransit")}
                      </th>
                      <th
                        onClick={() => handleSort("threshold")}
                        className="px-6 py-3 text-right font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        Threshold {renderSortIcon("threshold")}
                      </th>
                      <th
                        onClick={() => handleSort("status")}
                        className="px-6 py-3 text-center font-medium text-[#6B7280] cursor-pointer select-none hover:text-[#171717] dark:hover:text-white transition-colors"
                      >
                        Status {renderSortIcon("status")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
                    {filteredAndSortedStockItems.map((item) => (
                      <tr
                        key={item.id}
                        className={`hover:bg-[#EFF4FF]/50 dark:hover:bg-[#3D3D3D]/30 ${
                          item.quantity <= item.lowStockThreshold
                            ? "bg-[rgba(255,71,71,0.12)]/50 dark:bg-[rgba(255,71,71,0.12)]"
                            : ""
                        }`}
                      >
                        <td className="px-6 py-4 font-medium text-[#171717] dark:text-white">
                          {item.variant?.productName || "—"}
                        </td>
                        <td className="px-6 py-4 text-[#6B7280] font-mono text-xs">
                          {item.variant?.sku || "—"}
                        </td>
                        <td className="px-6 py-4 text-[#3D3D3D] dark:text-[#CCCBD0]">
                          {item.branch?.name || "—"}
                          <span className="ml-1 text-xs text-[#6B7280]">
                            ({item.branch?.branchCode})
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-[#171717] dark:text-white">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-right text-[#6B7280]">
                          {item.reserved}
                        </td>
                        <td className="px-6 py-4 text-right text-[#6B7280]">
                          {item.inTransit}
                        </td>
                        <td className="px-6 py-4 text-right text-[#6B7280]">
                          {item.lowStockThreshold}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {item.quantity <= item.lowStockThreshold ? (
                            <span className="inline-flex px-2.5 py-1 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] text-[#FF4747] dark:text-[#FF4747] rounded-full text-xs font-semibold">
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex px-2.5 py-1 bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] text-[#34BF87] dark:text-[#34BF87] rounded-full text-xs font-semibold">
                              In Stock
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Transfers Tab ──────────────────────────────────────── */}
        {activeTab === "transfers" && (
          <div>
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setShowTransferForm(!showTransferForm)}
                className="px-4 py-2.5 bg-[#03045E] text-white rounded-xl text-sm font-medium hover:bg-[#03045E]/90 transition-colors"
              >
                + New Transfer Request
              </button>
            </div>

            {showTransferForm && (
              <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-sm p-6 mb-6">
                <h3 className="text-lg font-semibold text-[#171717] dark:text-white mb-4">
                  Create Inter-Branch Transfer
                </h3>
                <form onSubmit={handleCreateTransfer} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                        Source Branch ID
                      </label>
                      <input
                        type="text"
                        value={transferForm.sourceBranchId}
                        onChange={(e) =>
                          setTransferForm({ ...transferForm, sourceBranchId: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:ring-2 focus:ring-[#03045E] focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                        Destination Branch ID
                      </label>
                      <input
                        type="text"
                        value={transferForm.destBranchId}
                        onChange={(e) =>
                          setTransferForm({ ...transferForm, destBranchId: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:ring-2 focus:ring-[#03045E] focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  {transferForm.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#EFF4FF] dark:bg-black rounded-xl">
                      <div>
                        <label className="block text-xs font-medium text-[#6B7280] mb-1">
                          Variant ID
                        </label>
                        <input
                          type="text"
                          value={item.variantId}
                          onChange={(e) => {
                            const items = [...transferForm.items];
                            items[idx].variantId = e.target.value;
                            setTransferForm({ ...transferForm, items });
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] text-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#6B7280] mb-1">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => {
                            const items = [...transferForm.items];
                            items[idx].quantity = parseInt(e.target.value) || 1;
                            setTransferForm({ ...transferForm, items });
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] text-sm"
                          required
                        />
                      </div>
                      <div className="flex items-end">
                        {transferForm.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const items = transferForm.items.filter((_, i) => i !== idx);
                              setTransferForm({ ...transferForm, items });
                            }}
                            className="px-3 py-2 text-[#FF4747] hover:bg-[rgba(255,71,71,0.12)] dark:hover:bg-[rgba(255,71,71,0.12)] rounded-lg text-sm"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setTransferForm({
                        ...transferForm,
                        items: [...transferForm.items, { variantId: "", quantity: 1, sku: "" }],
                      })
                    }
                    className="text-sm text-[#03045E] hover:underline"
                  >
                    + Add Item
                  </button>

                  <div>
                    <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                      Notes (optional)
                    </label>
                    <textarea
                      value={transferForm.notes}
                      onChange={(e) =>
                        setTransferForm({ ...transferForm, notes: e.target.value })
                      }
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-sm"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#03045E] text-white rounded-xl text-sm font-medium hover:bg-[#03045E]/90"
                    >
                      Submit Transfer Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTransferForm(false)}
                      className="px-6 py-2.5 bg-[#CCCBD0] text-[#3D3D3D] rounded-xl text-sm font-medium hover:bg-[#CCCBD0]/80"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Transfers List */}
            <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
                <h2 className="text-lg font-semibold text-[#171717] dark:text-white">
                  Inter-Branch Transfers
                </h2>
              </div>

              {transfers.length === 0 ? (
                <div className="p-12 text-center text-[#6B7280]">
                  No transfer records. Create your first inter-branch transfer.
                </div>
              ) : (
                <div className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
                  {transfers.map((t) => (
                    <div key={t.id} className="p-6 hover:bg-[#EFF4FF]/30 dark:hover:bg-[#3D3D3D]/20">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor(t.status)}`}>
                            {t.status}
                          </span>
                          <span className="text-sm text-[#6B7280]">
                            {new Date(t.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {t.status === "Requested" && (
                            <>
                              <button
                                onClick={() => handleTransferAction(t.id, "approve")}
                                className="px-3 py-1.5 bg-[#34BF87] text-white rounded-lg text-xs font-medium hover:bg-[#34BF87]/90"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleTransferAction(t.id, "cancel")}
                                className="px-3 py-1.5 bg-[#FF4747] text-white rounded-lg text-xs font-medium hover:bg-[#FF4747]/90"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {t.status === "Approved" && (
                            <button
                              onClick={() => handleTransferAction(t.id, "dispatch")}
                              className="px-3 py-1.5 bg-[#03045E] text-white rounded-lg text-xs font-medium hover:bg-[#03045E]/90"
                            >
                              Mark Dispatched
                            </button>
                          )}
                          {t.status === "Dispatched" && (
                            <button
                              onClick={() => handleTransferAction(t.id, "receive")}
                              className="px-3 py-1.5 bg-[#34BF87] text-white rounded-lg text-xs font-medium hover:bg-[#34BF87]/90"
                            >
                              Confirm Received
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-[#3D3D3D] dark:text-[#CCCBD0]">
                        <span className="font-medium">
                          {t.sourceBranch?.name || t.sourceBranchId}
                        </span>
                        <ArrowRight size={16} aria-hidden="true" className="text-[var(--icon-primary)]" />
                        <span className="font-medium">
                          {t.destBranch?.name || t.destBranchId}
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-[#6B7280]">
                        {t.items.length} item{t.items.length !== 1 ? "s" : ""} •{" "}
                        {t.items.reduce((sum, i) => sum + i.quantity, 0)} total units
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Counts Tab ─────────────────────────────────────────── */}
        {activeTab === "counts" && (
          <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
              <h2 className="text-lg font-semibold text-[#171717] dark:text-white">
                Physical Stock Counts
              </h2>
            </div>

            {counts.length === 0 ? (
              <div className="p-12 text-center text-[#6B7280]">
                No physical count records yet.
              </div>
            ) : (
              <div className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
                {counts.map((c) => {
                  const totalVariance = c.items.reduce(
                    (sum, i) => sum + Math.abs(i.variance || 0),
                    0
                  );

                  return (
                    <div key={c.id} className="p-6 hover:bg-[#EFF4FF]/30 dark:hover:bg-[#3D3D3D]/20">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor(c.status)}`}
                          >
                            {c.status}
                          </span>
                          <span className="text-sm text-[#6B7280]">
                            {c.branch?.name || c.branchId}
                          </span>
                          <span className="text-xs text-[#6B7280]">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {c.status === "PendingApproval" && (
                            <button
                              onClick={() => handleCountAction(c.id, "approve")}
                              className="px-3 py-1.5 bg-[#34BF87] text-white rounded-lg text-xs font-medium"
                            >
                              Approve
                            </button>
                          )}
                          {c.status === "Approved" && (
                            <button
                              onClick={() => handleCountAction(c.id, "apply")}
                              className="px-3 py-1.5 bg-[#03045E] text-white rounded-lg text-xs font-medium"
                            >
                              Apply Adjustments
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-sm text-[#6B7280]">
                        {c.items.length} items counted • Total variance:{" "}
                        <span
                          className={
                            totalVariance > 0
                              ? "text-[#FE974A] font-semibold"
                              : "text-[#34BF87]"
                          }
                        >
                          {totalVariance} units
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Restock Tab ────────────────────────────────────────── */}
        {activeTab === "restock" && (
          <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-sm p-6">
            <h2 className="text-lg font-semibold text-[#171717] dark:text-white mb-6">
              <PackagePlus size={16} aria-hidden="true" className="inline-block align-text-bottom" /> Restock Inventory
            </h2>

            <form onSubmit={handleRestock} className="space-y-5 max-w-xl">
              <div>
                <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                  Branch ID *
                </label>
                <input
                  type="text"
                  value={restockForm.branchId}
                  onChange={(e) =>
                    setRestockForm({ ...restockForm, branchId: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:ring-2 focus:ring-[#03045E] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                  Product Variant ID *
                </label>
                <input
                  type="text"
                  value={restockForm.productVariantId}
                  onChange={(e) =>
                    setRestockForm({
                      ...restockForm,
                      productVariantId: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:ring-2 focus:ring-[#03045E] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  min={1}
                  value={restockForm.quantity}
                  onChange={(e) =>
                    setRestockForm({
                      ...restockForm,
                      quantity: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:ring-2 focus:ring-[#03045E] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                  Supplier (optional)
                </label>
                <input
                  type="text"
                  value={restockForm.supplier}
                  onChange={(e) =>
                    setRestockForm({ ...restockForm, supplier: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-[#171717] dark:text-white focus:ring-2 focus:ring-[#03045E] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3D3D3D] dark:text-[#CCCBD0] mb-1">
                  Notes (optional)
                </label>
                <textarea
                  value={restockForm.notes}
                  onChange={(e) =>
                    setRestockForm({ ...restockForm, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-black text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-[#03045E] text-white rounded-xl text-sm font-semibold hover:bg-[#03045E]/90 transition-colors"
              >
                Submit Restock
              </button>
            </form>
          </div>
        )}

        {/* ── Movements Tab ──────────────────────────────────────── */}
        {activeTab === "movements" && (
          <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
              <h2 className="text-lg font-semibold text-[#171717] dark:text-white">
                Stock Movement History
              </h2>
              <p className="text-xs text-[#6B7280] mt-1">
                Immutable audit trail of all inventory changes
              </p>
            </div>

            {movements.length === 0 ? (
              <div className="p-12 text-center text-[#6B7280]">
                No stock movements recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#EFF4FF] dark:bg-black">
                    <tr>
                      <th className="px-6 py-3 text-left font-medium text-[#6B7280]">Date</th>
                      <th className="px-6 py-3 text-left font-medium text-[#6B7280]">Type</th>
                      <th className="px-6 py-3 text-right font-medium text-[#6B7280]">Before</th>
                      <th className="px-6 py-3 text-right font-medium text-[#6B7280]">Delta</th>
                      <th className="px-6 py-3 text-right font-medium text-[#6B7280]">After</th>
                      <th className="px-6 py-3 text-left font-medium text-[#6B7280]">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
                    {movements.map((m) => (
                      <tr key={m.id} className="hover:bg-[#EFF4FF]/30 dark:hover:bg-[#3D3D3D]/20">
                        <td className="px-6 py-3 text-[#6B7280] text-xs">
                          {new Date(m.createdAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                              m.movementType === "Sale"
                                ? "bg-[#E1EAFF] text-[#03045E]"
                                : m.movementType === "Restock"
                                ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]"
                                : m.movementType === "TransferOut"
                                ? "bg-[rgba(254,151,74,0.12)] text-[#FE974A]"
                                : m.movementType === "TransferIn"
                                ? "bg-[#EFF4FF] text-[#03045E]"
                                : m.movementType === "WriteOff"
                                ? "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
                                : "bg-[#F4F5F7] text-[#171717]"
                            }`}
                          >
                            {m.movementType}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right text-[#6B7280]">{m.quantityBefore}</td>
                        <td
                          className={`px-6 py-3 text-right font-semibold ${
                            m.delta > 0
                              ? "text-[#34BF87]"
                              : m.delta < 0
                              ? "text-[#FF4747]"
                              : "text-[#6B7280]"
                          }`}
                        >
                          {m.delta > 0 ? `+${m.delta}` : m.delta}
                        </td>
                        <td className="px-6 py-3 text-right text-[#171717] dark:text-white font-medium">
                          {m.quantityAfter}
                        </td>
                        <td className="px-6 py-3 text-[#6B7280] text-xs max-w-xs truncate">
                          {m.reason || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
