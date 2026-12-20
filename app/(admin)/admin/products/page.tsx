"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import CategorySelect from "@/components/ui/CategorySelect";
import {
  Package, CheckCircle2, XCircle, Clock, Search, RefreshCw,
  Eye, Tag, Store, ChevronDown, ChevronUp, Image as ImageIcon,
  CircleCheck,
  CircleX,
} from "lucide-react";

interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  barcode?: string;
  isActive: boolean;
  attributes?: string;
}

interface ProductImage {
  id: string;
  fileUrl: string;
  isPrimary: boolean;
}

interface ProductItem {
  id: string;
  nameEn: string;
  nameSo: string;
  descriptionEn?: string;
  descriptionSo?: string;
  condition: string;
  status: string;
  rejectionReason?: string;
  approvedVersion?: string;
  pendingEditVersion?: string;
  createdAt: string;
  shop: { id: string; name: string; slug: string; email: string };
  category: { id: string; nameEn: string; nameSo: string };
  variants: ProductVariant[];
  images: ProductImage[];
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  PendingApproval: { label: "Pending Review", color: "text-[#FE974A]", bg: "bg-[rgba(254,151,74,0.12)]" },
  Approved: { label: "Approved", color: "text-[#34BF87]", bg: "bg-[rgba(52,191,135,0.12)]" },
  Rejected: { label: "Rejected", color: "text-[#FF4747]", bg: "bg-[rgba(255,71,71,0.12)]" },
};

function formatSnapshot(snapshot?: string): string {
  if (!snapshot) return "{}";
  try {
    return JSON.stringify(JSON.parse(snapshot), null, 2);
  } catch {
    return "Pending edit snapshot is invalid and requires manual review.";
  }
}

function parseVariantAttributes(attributes?: string): [string, string][] {
  if (!attributes) return [];
  try {
    const parsed: unknown = JSON.parse(attributes);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    return Object.entries(parsed).map(([key, value]) => [key, String(value)]);
  } catch {
    return [];
  }
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);

  // Action modal state
  const [actionProduct, setActionProduct] = useState<ProductItem | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const params = statusFilter !== "ALL" ? `?status=${statusFilter}` : "";
      const res = await fetch(`/api/admin/products${params}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Unable to load product approval queue.");
      setProducts(data.products);
      setCounts(data.counts);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Unable to load product approval queue.");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchCategory = !categoryFilter || p.category?.id === categoryFilter;
    if (!matchCategory) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.nameEn.toLowerCase().includes(q) ||
      p.nameSo.toLowerCase().includes(q) ||
      p.shop.name.toLowerCase().includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  });

  const handleAction = async () => {
    if (!actionProduct || !actionType) return;
    setActionLoading(true);
    setActionMsg(null);

    try {
      const endpoint = `/api/admin/products/${actionProduct.id}/${actionType}`;
      const body = actionType === "reject" ? { reason: rejectReason || "Product does not meet marketplace standards." } : {};

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setActionMsg({ type: "error", text: data.error || "Action failed." });
      } else {
        setActionMsg({ type: "success", text: data.message });
        setTimeout(() => {
          setActionProduct(null);
          setActionType(null);
          setRejectReason("");
          fetchProducts();
        }, 1200);
      }
    } catch {
      setActionMsg({ type: "error", text: "Network error. Please try again." });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
            Product Approval Queue
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Review vendor product submissions, approve or reject with reason
          </p>
        </div>
        <button
          onClick={fetchProducts}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#CCCBD0] text-xs font-bold text-[#171717] hover:bg-[#F4F5F7] transition shadow-sm self-start"
        >
          <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-[rgba(254,151,74,0.12)] border border-[#FE974A]/30 rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#FE974A] uppercase mb-2">Pending Review</div>
          <div className="text-3xl font-black text-[#FE974A]">{counts.pending}</div>
        </div>
        <div className="p-5 bg-[rgba(52,191,135,0.12)] border border-[#34BF87]/30 rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#34BF87] uppercase mb-2">Approved & Live</div>
          <div className="text-3xl font-black text-[#34BF87]">{counts.approved}</div>
        </div>
        <div className="p-5 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#FF4747] uppercase mb-2">Rejected</div>
          <div className="text-3xl font-black text-[#FF4747]">{counts.rejected}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name, shop, or SKU..."
            className="w-full h-11 pl-10 pr-4 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
          />
        </div>
        <div className="w-full md:w-56">
          <CategorySelect
            allowAll
            allLabel="All Categories / Dhammaan"
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            className="h-11"
          />
        </div>
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl overflow-x-auto text-xs font-bold">
          {["ALL", "PendingApproval", "Approved", "Rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                statusFilter === s ? "bg-[#03045E] text-white shadow-sm" : "text-[#6B7280] hover:text-[#171717]"
              }`}
            >
              {s === "PendingApproval" ? "Pending" : s}
            </button>
          ))}
        </div>
      </div>
      {loadError && !isLoading && (
        <div role="alert" className="rounded-xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] p-3 text-sm text-[#FF4747]">{loadError}</div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-[18px] border border-[#CCCBD0] overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <RefreshCw aria-hidden="true" className="w-[24px] h-[24px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
          </div>
        ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-[#6B7280] text-sm">No products found in this category.</div>
        ) : (
          <div className="divide-y divide-[#CCCBD0]">
            {filtered.map((product) => {
              const cfg = STATUS_CONFIG[product.status] || STATUS_CONFIG.PendingApproval;
              const isExpanded = expandedProduct === product.id;
              const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
              const hasPendingEdit = !!product.pendingEditVersion;

              return (
                <div key={product.id} className="hover:bg-[#F4F5F7] transition">
                  <div className="p-4 flex items-center gap-4 flex-wrap">
                    {/* Image */}
                    <div className="media-frame relative w-14 h-14 rounded-xl overflow-hidden shrink-0">
                      {primaryImage ? (
                        <Image
                          src={primaryImage.fileUrl}
                          alt={product.nameEn}
                          width={56}
                          height={56}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <Package aria-hidden="true" className="w-[24px] h-[24px] text-[var(--icon-primary)]" />
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-[#171717] truncate">{product.nameEn}</div>
                      <div className="text-xs text-[#6B7280]">{product.nameSo}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-[#6B7280] flex items-center gap-1">
                          <Store aria-hidden="true" className="w-[16px] h-[16px]" /> {product.shop.name}
                        </span>
                        <span className="text-xs text-[#6B7280] flex items-center gap-1">
                          <Tag aria-hidden="true" className="w-[16px] h-[16px]" /> {product.category.nameEn}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#03045E] font-medium">
                          {product.condition}
                        </span>
                        {hasPendingEdit && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[rgba(254,151,74,0.12)] text-[#FE974A] font-bold">
                            Edit Pending
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Status */}
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${cfg.color} ${cfg.bg}`}>
                      {cfg.label}
                    </span>

                    {/* Variants */}
                    <div className="text-xs text-[#6B7280] text-right">
                      {product.variants.length} variant{product.variants.length !== 1 ? "s" : ""}
                      <br />
                      <span className="font-bold text-[#171717]">
                        ${product.variants.length ? Math.min(...product.variants.map((v) => v.price)).toFixed(2) : "—"}
                        {product.variants.length > 1 ? "+" : ""}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {(product.status === "PendingApproval") && (
                        <>
                          <button
                            onClick={() => { setActionProduct(product); setActionType("approve"); setActionMsg(null); }}
                            className="px-3 py-1.5 rounded-lg bg-[#34BF87] text-white text-xs font-bold hover:bg-[#34BF87] transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => { setActionProduct(product); setActionType("reject"); setRejectReason(""); setActionMsg(null); }}
                            className="px-3 py-1.5 rounded-lg bg-[#FF4747] text-white text-xs font-bold hover:bg-[#FF4747] transition"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {product.status === "Rejected" && (
                        <button
                          onClick={() => { setActionProduct(product); setActionType("approve"); setActionMsg(null); }}
                          className="px-3 py-1.5 rounded-lg border border-[#34BF87] text-[#34BF87] text-xs font-bold hover:bg-[rgba(52,191,135,0.12)] transition"
                        >
                          Re-approve
                        </button>
                      )}
                      <button aria-label="Toggle product details"
                        onClick={() => setExpandedProduct(isExpanded ? null : product.id)}
                        className="p-1.5 rounded-lg border border-[#CCCBD0] text-[#6B7280] hover:text-[#171717] transition"
                      >
                        {isExpanded ? <ChevronUp aria-hidden="true" className="w-[16px] h-[16px]" /> : <ChevronDown aria-hidden="true" className="w-[16px] h-[16px]" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="px-4 pb-4 bg-[#F4F5F7] border-t border-[#CCCBD0]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        {/* Description */}
                        <div>
                          <h4 className="text-xs font-bold text-[#171717] uppercase mb-2">Descriptions</h4>
                          <div className="space-y-2">
                            {product.descriptionEn && (
                              <p className="text-xs text-[#6B7280]"><strong>EN:</strong> {product.descriptionEn}</p>
                            )}
                            {product.descriptionSo && (
                              <p className="text-xs text-[#6B7280]"><strong>SO:</strong> {product.descriptionSo}</p>
                            )}
                          </div>
                          {product.rejectionReason && (
                            <div className="mt-3 p-3 bg-[rgba(255,71,71,0.12)] rounded-xl text-xs text-[#FF4747]">
                              <strong>Rejection Reason:</strong> {product.rejectionReason}
                            </div>
                          )}
                          {hasPendingEdit && (
                            <div className="mt-3 p-3 bg-[rgba(254,151,74,0.12)] rounded-xl text-xs text-[#FE974A]">
                              <strong>Pending Edit:</strong> Vendor submitted changes that require re-approval.
                              <pre className="mt-1 text-[10px] overflow-auto max-h-24">
                                {formatSnapshot(product.pendingEditVersion)}
                              </pre>
                            </div>
                          )}
                        </div>

                        {/* Variants */}
                        <div>
                          <h4 className="text-xs font-bold text-[#171717] uppercase mb-2">Variants & SKUs</h4>
                          <div className="space-y-2">
                            {product.variants.map((v) => (
                              <div key={v.id} className="p-2 bg-white rounded-lg border border-[#CCCBD0] text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-bold text-[#03045E]">{v.sku}</span>
                                  <span className="font-bold text-[#171717]">${v.price.toFixed(2)}</span>
                                </div>
                                {v.barcode && <div className="text-[#6B7280] mt-0.5">Barcode: {v.barcode}</div>}
                                {v.attributes && (
                                  <div className="text-[#6B7280] mt-0.5">
                                    {parseVariantAttributes(v.attributes).map(([k, val]) => (
                                      <span key={k} className="mr-2">{k}: {val}</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Images */}
                        {product.images.length > 0 && (
                          <div className="md:col-span-2">
                            <h4 className="text-xs font-bold text-[#171717] uppercase mb-2">
                              Images ({product.images.length})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {product.images.map((img) => (
                                <a
                                  key={img.id}
                                  href={img.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="w-20 h-20 rounded-xl bg-[#EFF4FF] overflow-hidden border border-[#CCCBD0] hover:border-[#03045E] transition relative"
                                >
                                  <Image
                                    src={img.fileUrl}
                                    alt="product"
                                    width={80}
                                    height={80}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                                  />
                                  {img.isPrimary && (
                                    <span className="absolute bottom-0 left-0 right-0 bg-[#03045E] text-white text-[9px] text-center py-0.5 font-bold">
                                      Primary
                                    </span>
                                  )}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Modal */}
      {actionProduct && actionType && (
        <div className="fixed inset-0 z-50 bg-[#171717]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#CCCBD0]">
            <h3 className="text-lg font-black text-[#171717] mb-2">
              {actionType === "approve" ? <><CircleCheck size={16} aria-hidden="true" className="inline-block align-text-bottom" /> Approve Product</> : <><CircleX size={16} aria-hidden="true" className="inline-block align-text-bottom" /> Reject Product</>}
            </h3>
            <p className="text-xs text-[#6B7280] mb-4">
              <strong>{actionProduct.nameEn}</strong> — {actionProduct.shop.name}
            </p>
            <p className="text-xs text-[#6B7280] mb-4 leading-relaxed">
              {actionType === "approve"
                ? "This product will be published to the marketplace immediately and become visible to customers."
                : "The product will be marked as Rejected. If it had an approved version, it will be restored. Vendor will see the reason."}
            </p>

            {actionType === "reject" && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                  Rejection Reason *
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Explain why this product was rejected..."
                  className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]"
                />
              </div>
            )}

            {actionMsg && (
              <div className={`p-3 rounded-xl text-xs mb-4 ${
                actionMsg.type === "success" ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
              }`}>
                {actionMsg.text}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setActionProduct(null); setActionType(null); }}
                className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280]"
              >
                Cancel
              </button>
              <button aria-label="Confirm"
                onClick={handleAction}
                disabled={actionLoading}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white transition ${
                  actionType === "approve"
                    ? "bg-[#34BF87] hover:bg-[#34BF87]"
                    : "bg-[#FF4747] hover:bg-[#FF4747]"
                }`}
              >
                {actionLoading ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <span>Confirm</span>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
