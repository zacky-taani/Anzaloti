"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import CategorySelect from "@/components/ui/CategorySelect";
import {
  Package, Plus, RefreshCw, Search, CheckCircle2, Clock, XCircle,
  Tag, DollarSign, Pencil, Eye,
  ArrowRight,
} from "lucide-react";

interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  isActive: boolean;
}

interface ProductItem {
  id: string;
  nameEn: string;
  nameSo: string;
  condition: string;
  status: string;
  rejectionReason?: string;
  pendingEditVersion?: string;
  createdAt: string;
  category: { nameEn: string; nameSo: string };
  variants: ProductVariant[];
  images: { fileUrl: string; isPrimary: boolean }[];
}

const STATUS = {
  PendingApproval: { label: "Pending Review", color: "text-[#FE974A]", bg: "bg-[rgba(254,151,74,0.12)]", icon: Clock },
  Approved: { label: "Approved & Live", color: "text-[#34BF87]", bg: "bg-[rgba(52,191,135,0.12)]", icon: CheckCircle2 },
  Rejected: { label: "Rejected", color: "text-[#FF4747]", bg: "bg-[rgba(255,71,71,0.12)]", icon: XCircle },
};

export default function VendorProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [shopId, setShopId] = useState("");

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = shopId ? `?shopId=${shopId}` : "";
      const res = await fetch(`/api/vendor/products${params}`);
      const data = await res.json();
      if (data.success) setProducts(data.products);
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  }, [shopId]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
    const matchCategory = !categoryFilter || (p as any).categoryId === categoryFilter || (p as any).category?.id === categoryFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || p.nameEn.toLowerCase().includes(q) || p.nameSo.toLowerCase().includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q));
    return matchStatus && matchCategory && matchSearch;
  });

  const counts = {
    total: products.length,
    pending: products.filter((p) => p.status === "PendingApproval").length,
    approved: products.filter((p) => p.status === "Approved").length,
    rejected: products.filter((p) => p.status === "Rejected").length,
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
            My Products / Alaabta
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Manage your product catalogue — new products go through admin approval before going live
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button aria-label="Refresh products" onClick={fetchProducts} className="p-2.5 rounded-xl border border-[#CCCBD0] hover:bg-[#F4F5F7] text-[#6B7280] transition">
            <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </button>
          <Link
            href="/vendor/products/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition shadow-sm"
          >
            <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total", value: counts.total, color: "text-[#171717]", bg: "bg-white" },
          { label: "Pending Review", value: counts.pending, color: "text-[#FE974A]", bg: "bg-[rgba(254,151,74,0.12)]" },
          { label: "Approved & Live", value: counts.approved, color: "text-[#34BF87]", bg: "bg-[rgba(52,191,135,0.12)]" },
          { label: "Rejected", value: counts.rejected, color: "text-[#FF4747]", bg: "bg-[rgba(255,71,71,0.12)]" },
        ].map((s) => (
          <div key={s.label} className={`p-4 ${s.bg} border border-[#CCCBD0] rounded-[18px] shadow-sm`}>
            <div className="text-xs font-bold text-[#6B7280] uppercase mb-1">{s.label}</div>
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Info Banner for approval flow */}
      <div className="p-4 bg-[#EFF4FF] border border-[#E1EAFF] rounded-[16px] flex items-start gap-3">
        <Clock aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)] mt-0.5 shrink-0" />
        <div className="text-xs text-[#03045E]">
          <strong>Approval Flow:</strong> All new products and important edits (name, price, description, images, category, condition) require admin approval. Approved products stay live during re-review. Stock quantity updates bypass approval.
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
            placeholder="Search by product name or SKU..."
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

      {/* Products List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <RefreshCw aria-hidden="true" className="w-[24px] h-[24px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#CCCBD0] rounded-[18px] p-16 text-center">
          <Package aria-hidden="true" className="w-[32px] h-[32px] text-[#CCCBD0] mx-auto mb-4" />
          <h3 className="font-bold text-[#171717] mb-1">No products yet</h3>
          <p className="text-sm text-[#6B7280] mb-5">Add your first product to start selling on Anzaloti</p>
          <Link href="/vendor/products/new" className="px-5 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold inline-flex items-center gap-2">
            <Plus aria-hidden="true" className="w-[16px] h-[16px]" /> Add First Product
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-[18px] border border-[#CCCBD0] overflow-hidden shadow-sm">
          <div className="divide-y divide-[#CCCBD0]">
            {filtered.map((product) => {
              const cfg = STATUS[product.status as keyof typeof STATUS] || STATUS.PendingApproval;
              const StatusIcon = cfg.icon;
              const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
              const minPrice = product.variants.length > 0 ? Math.min(...product.variants.map((v) => v.price)) : 0;

              return (
                <div key={product.id} className="p-4 flex items-center gap-4 hover:bg-[#F4F5F7] transition flex-wrap">
                  {/* Image */}
                  <div className="media-frame relative w-14 h-14 rounded-xl overflow-hidden shrink-0">
                    {primaryImage ? (
                      <Image src={primaryImage.fileUrl} alt={product.nameEn} fill className="object-cover"
                        onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    ) : (
                      <Package aria-hidden="true" className="w-[24px] h-[24px] text-[var(--icon-primary)]" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#171717] truncate">{product.nameEn}</div>
                    <div className="text-xs text-[#6B7280] truncate">{product.nameSo}</div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-xs text-[#6B7280] flex items-center gap-1">
                        <Tag aria-hidden="true" className="w-[16px] h-[16px]" /> {product.category.nameEn}
                      </span>
                      <span className="text-xs text-[#6B7280] flex items-center gap-1">
                        <DollarSign aria-hidden="true" className="w-[16px] h-[16px]" /> ${minPrice.toFixed(2)}
                        {product.variants.length > 1 ? "+" : ""}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F4F5F7] text-[#6B7280] font-medium">
                        {product.condition}
                      </span>
                      {product.pendingEditVersion && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[rgba(254,151,74,0.12)] text-[#FE974A] font-bold">
                          Edit Under Review
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status */}
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.color} ${cfg.bg} shrink-0`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    {cfg.label}
                  </div>

                  {/* Variants count */}
                  <div className="text-xs text-[#6B7280] text-right shrink-0">
                    {product.variants.length} variant{product.variants.length !== 1 ? "s" : ""}
                    <br />
                    <span className="font-mono text-[10px]">{product.variants[0]?.sku || "—"}</span>
                  </div>

                  {/* Actions */}
                  <Link
                    href={`/vendor/products/${product.id}/edit`}
                    className="p-2 rounded-lg border border-[#CCCBD0] text-[#6B7280] hover:text-[#03045E] hover:border-[#03045E] transition shrink-0"
                  >
                    <Pencil aria-hidden="true" className="w-[16px] h-[16px]" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Rejection reasons panel */}
      {products.some((p) => p.status === "Rejected" && p.rejectionReason) && (
        <div className="bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 rounded-[18px] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#FF4747]">Products Requiring Attention</h3>
          {products
            .filter((p) => p.status === "Rejected" && p.rejectionReason)
            .map((p) => (
              <div key={p.id} className="p-3 bg-white rounded-xl border border-[#FF4747]/30">
                <div className="font-bold text-sm text-[#171717]">{p.nameEn}</div>
                <div className="text-xs text-[#FF4747] mt-1">
                  <strong>Reason:</strong> {p.rejectionReason}
                </div>
                <Link href={`/vendor/products/${p.id}/edit`} className="text-xs text-[#03045E] font-bold mt-2 inline-block hover:underline">
                  Edit and resubmit <ArrowRight size={16} aria-hidden="true" className="inline-block align-text-bottom" />
                </Link>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}