"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import CategorySelect from "@/components/ui/CategorySelect";
import { RefreshCw, Check, AlertTriangle, ChevronLeft, Info } from "lucide-react";

type VariantDraft = {
  id?: string;
  sku: string;
  barcode: string;
  price: string;
  compareAtPrice: string;
  attributesJson: string;
  isActive: boolean;
};

type CategoryOption = { id: string; nameEn: string; nameSo: string };

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ nameEn: "", nameSo: "", descriptionEn: "", descriptionSo: "", condition: "New", categoryId: "" });
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/vendor/products/${productId}`)
      .then(async (response) => {
          const d = await response.json();
          if (!response.ok || !d.success) throw new Error(d.error || "Unable to load product.");
          setProduct(d.product);
          setForm({
            nameEn: d.product.nameEn,
            nameSo: d.product.nameSo,
            descriptionEn: d.product.descriptionEn || "",
            descriptionSo: d.product.descriptionSo || "",
            condition: d.product.condition,
            categoryId: d.product.categoryId,
          });
          setVariants((d.product.variants || []).map((variant: any) => {
            let attributes = {};
            try {
              attributes = variant.attributes ? JSON.parse(variant.attributes) : {};
            } catch {
              attributes = {};
            }
            return {
              id: variant.id,
              sku: variant.sku,
              barcode: variant.barcode || "",
              price: String(variant.price),
              compareAtPrice: variant.compareAtPrice == null ? "" : String(variant.compareAtPrice),
              attributesJson: JSON.stringify(attributes, null, 2),
              isActive: variant.isActive,
            };
          }));
          setImages((d.product.images || []).sort((a: any, b: any) => a.sortOrder - b.sortOrder).map((image: any) => image.fileUrl));
      })
      .catch((error: unknown) => {
          setMsg({ type: "error", text: error instanceof Error ? error.message : "Unable to load product." });
      })
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    fetch("/api/categories")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to load categories.");
        setCategories(data.categories);
      })
      .catch((error: unknown) => {
        setMsg({ type: "error", text: error instanceof Error ? error.message : "Unable to load categories." });
      });
  }, []);

  const handleSave = async () => {
    if (!form.nameEn.trim() || !form.nameSo.trim()) {
      setMsg({ type: "error", text: "Both English and Somali names are required." });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const variantPayload = variants.map((variant) => {
        let attributes: Record<string, string> = {};
        try {
          attributes = JSON.parse(variant.attributesJson || "{}");
        } catch {
          throw new Error(`Variant ${variant.sku || "without SKU"} has invalid attributes JSON.`);
        }
        if (!attributes || typeof attributes !== "object" || Array.isArray(attributes) ||
          Object.values(attributes).some((value) => typeof value !== "string")) {
          throw new Error(`Variant ${variant.sku || "without SKU"} attributes must be a JSON object of string values.`);
        }
        return {
          ...(variant.id ? { id: variant.id } : {}),
          sku: variant.sku,
          barcode: variant.barcode || null,
          price: Number(variant.price),
          compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : null,
          attributes,
          isActive: variant.isActive,
        };
      });
      const res = await fetch(`/api/vendor/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, variants: variantPayload, images: images.filter((image) => image.trim()) }),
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
    } catch (error: unknown) {
      setMsg({ type: "error", text: error instanceof Error ? error.message : "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw aria-hidden="true" className="w-[24px] h-[24px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
    </div>
  );

  if (!product) return (
    <div role={msg?.type === "error" ? "alert" : undefined} className={`text-center py-16 ${msg?.type === "error" ? "text-[#FF4747]" : "text-[#6B7280]"}`}>
      {msg?.text || "Product not found."}
    </div>
  );

  return (
    <div className="space-y-8 font-sans max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <button aria-label="Back" onClick={() => router.back()} className="p-2 rounded-xl border border-[#CCCBD0] text-[#6B7280] hover:text-[#171717] transition">
          <ChevronLeft aria-hidden="true" className="w-[16px] h-[16px]" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-[#171717]">Edit Product</h1>
          <p className="text-xs text-[#6B7280]">{product.nameEn}</p>
        </div>
      </div>

      {/* Approval Flow Notice */}
      <div className="p-4 bg-[#EFF4FF] border border-[#E1EAFF] rounded-[16px] flex items-start gap-3">
        <Info aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)] mt-0.5 shrink-0" />
        <div className="text-xs text-[#03045E]">
          <strong>Important edits</strong> (name, description, condition, category, variants, prices, and images) will trigger admin re-approval. Your currently approved version stays live during review. Stock quantity updates bypass approval.
        </div>
      </div>

      {product.status === "Rejected" && product.rejectionReason && (
        <div className="p-4 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 rounded-[16px] flex items-start gap-3">
          <AlertTriangle aria-hidden="true" className="w-[20px] h-[20px] text-[#FF4747] mt-0.5 shrink-0" />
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
              className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Name (SO) *</label>
            <input type="text" value={form.nameSo} onChange={(e) => setForm({ ...form, nameSo: e.target.value })}
              className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Condition</label>
          <div className="flex gap-3">
            {["New", "Refurbished", "Used"].map((c) => (
              <label key={c} className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer text-xs font-bold transition ${
                form.condition === c ? "border-[#03045E] bg-[#EFF4FF] text-[#03045E]" : "border-[#CCCBD0] text-[#6B7280]"
              }`}>
                <input type="radio" value={c} checked={form.condition === c} onChange={() => setForm({ ...form, condition: c })} className="sr-only" />
                {c}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
            Category
          </label>
          <CategorySelect
            value={form.categoryId}
            onChange={(val) => setForm({ ...form, categoryId: val })}
            placeholder={product?.category ? `${product.category.nameEn} / ${product.category.nameSo}` : "— Select a category —"}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Description (EN)</label>
          <textarea rows={3} value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
            className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Description (SO)</label>
          <textarea rows={3} value={form.descriptionSo} onChange={(e) => setForm({ ...form, descriptionSo: e.target.value })}
            className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
        </div>

        <section className="space-y-3 border-t border-[#CCCBD0] pt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171717]">Variants and pricing</h2>
            <button type="button" onClick={() => setVariants((current) => [...current, {
              sku: "", barcode: "", price: "", compareAtPrice: "", attributesJson: "{}", isActive: true,
            }])} className="text-xs font-bold text-[#03045E]">Add variant</button>
          </div>
          {variants.map((variant, index) => (
            <div key={variant.id || `new-${index}`} className="space-y-3 rounded-xl border border-[#CCCBD0] p-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-bold text-[#171717]">SKU
                  <input value={variant.sku} onChange={(event) => setVariants((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, sku: event.target.value } : item))}
                    className="mt-1 w-full h-10 px-3 font-normal border border-[#CCCBD0] rounded-xl" />
                </label>
                <label className="text-xs font-bold text-[#171717]">Barcode
                  <input value={variant.barcode} onChange={(event) => setVariants((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, barcode: event.target.value } : item))}
                    className="mt-1 w-full h-10 px-3 font-normal border border-[#CCCBD0] rounded-xl" />
                </label>
                <label className="text-xs font-bold text-[#171717]">Price
                  <input type="number" min="0.01" step="0.01" value={variant.price} onChange={(event) => setVariants((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, price: event.target.value } : item))}
                    className="mt-1 w-full h-10 px-3 font-normal border border-[#CCCBD0] rounded-xl" />
                </label>
                <label className="text-xs font-bold text-[#171717]">Compare-at price
                  <input type="number" min="0.01" step="0.01" value={variant.compareAtPrice} onChange={(event) => setVariants((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, compareAtPrice: event.target.value } : item))}
                    className="mt-1 w-full h-10 px-3 font-normal border border-[#CCCBD0] rounded-xl" />
                </label>
              </div>
              <label className="block text-xs font-bold text-[#171717]">Attributes (JSON)
                <textarea rows={3} value={variant.attributesJson} onChange={(event) => setVariants((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, attributesJson: event.target.value } : item))}
                  className="mt-1 w-full p-3 font-mono font-normal border border-[#CCCBD0] rounded-xl" />
              </label>
              <label className="flex items-center gap-2 text-xs text-[#171717]">
                <input type="checkbox" checked={variant.isActive} onChange={(event) => setVariants((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, isActive: event.target.checked } : item))} />
                Active and available for sale
              </label>
              {!variant.id && (
                <button type="button" onClick={() => setVariants((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  className="text-xs text-[#FF4747]">Remove unsaved variant</button>
              )}
            </div>
          ))}
        </section>

        <section className="space-y-3 border-t border-[#CCCBD0] pt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171717]">Product images</h2>
            <button type="button" onClick={() => setImages((current) => [...current, ""])} className="text-xs font-bold text-[#03045E]">Add image</button>
          </div>
          {images.map((image, index) => (
            <div key={index} className="flex gap-2">
              <input value={image} onChange={(event) => setImages((current) => current.map((url, imageIndex) => imageIndex === index ? event.target.value : url))}
                placeholder="https://... or /uploads/..." className="h-10 flex-1 px-3 text-xs border border-[#CCCBD0] rounded-xl" />
              <button type="button" onClick={() => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                className="px-3 text-xs text-[#FF4747]">Remove</button>
            </div>
          ))}
        </section>

        {msg && (
          <div className={`p-3 rounded-xl text-xs ${msg.type === "success" ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"}`}>
            {msg.text}
          </div>
        )}

        <div className="flex justify-between pt-2">
          <button onClick={() => router.push("/vendor/products")} className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280]">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition disabled:opacity-60">
            {saving ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <Check aria-hidden="true" className="w-[16px] h-[16px]" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
