"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { RefreshCw, Check, AlertTriangle, ChevronLeft, Info } from "lucide-react";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ nameEn: "", nameSo: "", descriptionEn: "", descriptionSo: "", condition: "New", categoryId: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/vendor/products/${productId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setProduct(d.product);
          setForm({
            nameEn: d.product.nameEn,
            nameSo: d.product.nameSo,
            descriptionEn: d.product.descriptionEn || "",
            descriptionSo: d.product.descriptionSo || "",
            condition: d.product.condition,
            categoryId: d.product.categoryId,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleSave = async () => {
    if (!form.nameEn.trim() || !form.nameSo.trim()) {
      setMsg({ type: "error", text: "Both English and Somali names are required." });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/vendor/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: "success", text: data.message });
        if (data.isReapprovalTriggered) {
          setMsg({ type: "success", text: "Important edits submitted for admin re-approval. Your previously approved version stays live." });
        }
        setTimeout(() => router.push("/vendor/products"), 2500);
      } else {
        setMsg({ type: "error", text: data.error });
      }
    } catch {
      setMsg({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw className="w-6 h-6 animate-spin text-[#2F4EFF]" />
    </div>
  );

  if (!product) return (
    <div className="text-center py-16 text-[#6B7280]">Product not found.</div>
  );

  return (
    <div className="space-y-8 font-sans max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 rounded-xl border border-[#CCCBD0] text-[#6B7280] hover:text-[#171717] transition">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-[#171717]">Edit Product</h1>
          <p className="text-xs text-[#6B7280]">{product.nameEn}</p>
        </div>
      </div>

      {/* Approval Flow Notice */}
      <div className="p-4 bg-[#EFF4FF] border border-[#E1EAFF] rounded-[16px] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#2F4EFF] mt-0.5 shrink-0" />
        <div className="text-xs text-[#2F4EFF]">
          <strong>Important edits</strong> (name, description, condition, category) will trigger admin re-approval. Your currently approved version stays live during review. Stock quantity updates bypass approval.
        </div>
      </div>

      {product.status === "Rejected" && product.rejectionReason && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-[16px] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#FF4747] mt-0.5 shrink-0" />
          <div className="text-xs text-[#FF4747]">
            <strong>Rejected:</strong> {product.rejectionReason}
          </div>
        </div>
      )}

      <div className="bg-white border border-[#CCCBD0] rounded-[18px] p-6 space-y-5 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Name (EN) *</label>
            <input type="text" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#2F4EFF]" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Name (SO) *</label>
            <input type="text" value={form.nameSo} onChange={(e) => setForm({ ...form, nameSo: e.target.value })}
              className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#2F4EFF]" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Condition</label>
          <div className="flex gap-3">
            {["New", "Refurbished", "Used"].map((c) => (
              <label key={c} className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer text-xs font-bold transition ${
                form.condition === c ? "border-[#2F4EFF] bg-[#EFF4FF] text-[#2F4EFF]" : "border-[#CCCBD0] text-[#6B7280]"
              }`}>
                <input type="radio" value={c} checked={form.condition === c} onChange={() => setForm({ ...form, condition: c })} className="sr-only" />
                {c}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Description (EN)</label>
          <textarea rows={3} value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
            className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#2F4EFF]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Description (SO)</label>
          <textarea rows={3} value={form.descriptionSo} onChange={(e) => setForm({ ...form, descriptionSo: e.target.value })}
            className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#2F4EFF]" />
        </div>

        {msg && (
          <div className={`p-3 rounded-xl text-xs ${msg.type === "success" ? "bg-emerald-50 text-[#34BF87]" : "bg-red-50 text-[#FF4747]"}`}>
            {msg.text}
          </div>
        )}

        <div className="flex justify-between pt-2">
          <button onClick={() => router.push("/vendor/products")} className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280]">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2F4EFF] text-white text-xs font-bold hover:bg-[#263FD4] transition disabled:opacity-60">
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}