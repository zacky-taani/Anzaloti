"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CategorySelect from "@/components/ui/CategorySelect";
import {
  Package, Tag, ChevronRight, ChevronLeft, Plus, X, RefreshCw, Check, AlertTriangle
} from "lucide-react";

interface Category {
  id: string;
  nameEn: string;
  nameSo: string;
  slug: string;
  requiresBatchExpiry: boolean;
  attributes: { key: string; labelEn: string; labelSo: string; type: string; required: boolean; options: string[] }[];
}

interface VariantInput {
  sku: string;
  barcode: string;
  price: string;
  compareAtPrice: string;
  attributes: Record<string, string>;
  isActive: boolean;
}

const STEPS = ["Basic Info", "Variants", "Images & Submit"];

export default function NewProductPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState<Category | null>(null);
  const [shopId, setShopId] = useState("");

  // Step 1: Basic Info
  const [form, setForm] = useState({
    nameEn: "", nameSo: "", descriptionEn: "", descriptionSo: "",
    condition: "New", categoryId: "",
  });

  // Step 2: Variants
  const [variants, setVariants] = useState<VariantInput[]>([
    { sku: "", barcode: "", price: "", compareAtPrice: "", attributes: {}, isActive: true }
  ]);

  // Step 3: Images
  const [imageUrls, setImageUrls] = useState<string[]>([""]);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((d) => {
      if (d.success) setCategories(d.categories);
    });
  }, []);

  const handleCategoryChange = (id: string) => {
    const cat = categories.find((c) => c.id === id) || null;
    setSelectedCat(cat);
    setForm((f) => ({ ...f, categoryId: id }));
    // Reset variant attributes when category changes
    if (cat) {
      setVariants((vs) => vs.map((v) => ({ ...v, attributes: {} })));
    }
  };

  const addVariant = () => {
    setVariants((vs) => [...vs, { sku: "", barcode: "", price: "", compareAtPrice: "", attributes: {}, isActive: true }]);
  };

  const removeVariant = (idx: number) => {
    setVariants((vs) => vs.filter((_, i) => i !== idx));
  };

  const updateVariant = (idx: number, field: string, value: string | boolean) => {
    setVariants((vs) => vs.map((v, i) => i === idx ? { ...v, [field]: value } : v));
  };

  const updateVariantAttr = (varIdx: number, key: string, value: string) => {
    setVariants((vs) => vs.map((v, i) => i === varIdx ? { ...v, attributes: { ...v.attributes, [key]: value } } : v));
  };

  const validateStep = (): string[] => {
    const errs: string[] = [];
    if (step === 0) {
      if (!form.nameEn.trim()) errs.push("English product name is required");
      if (!form.nameSo.trim()) errs.push("Somali product name is required");
      if (!form.categoryId) errs.push("Please select a category");
    }
    if (step === 1) {
      variants.forEach((v, i) => {
        if (!v.price || isNaN(Number(v.price)) || Number(v.price) <= 0) {
          errs.push(`Variant ${i + 1}: valid price is required`);
        }
        for (const attribute of selectedCat?.attributes || []) {
          if (attribute.required && !v.attributes[attribute.key]?.trim()) {
            errs.push(`Variant ${i + 1}: ${attribute.labelEn} is required`);
          }
        }
      });
      if (variants.length === 0) errs.push("At least one variant is required");
    }
    return errs;
  };

  const handleNext = () => {
    const errs = validateStep();
    if (errs.length > 0) { setErrors(errs); return; }
    setErrors([]);
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    const errs = validateStep();
    if (errs.length > 0) { setErrors(errs); return; }
    setErrors([]);
    setSubmitting(true);

    const payload = {
      shopId: shopId || undefined,
      categoryId: form.categoryId,
      nameEn: form.nameEn.trim(),
      nameSo: form.nameSo.trim(),
      descriptionEn: form.descriptionEn.trim() || undefined,
      descriptionSo: form.descriptionSo.trim() || undefined,
      condition: form.condition,
      variants: variants.map((v) => ({
        sku: v.sku.trim() || undefined,
        barcode: v.barcode.trim() || undefined,
        price: parseFloat(v.price),
        compareAtPrice: v.compareAtPrice ? parseFloat(v.compareAtPrice) : undefined,
        attributes: Object.keys(v.attributes).length > 0 ? v.attributes : undefined,
        isActive: v.isActive,
      })),
      images: imageUrls.filter((u) => u.trim()),
    };

    try {
      const res = await fetch("/api/vendor/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        setTimeout(() => router.push("/vendor/products"), 2000);
      } else {
        setErrors([data.error]);
      }
    } catch {
      setErrors(["Network error. Please try again."]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 font-sans max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">Add New Product</h1>
        <p className="text-xs text-[#6B7280] mt-1">
          Products go through admin approval before appearing in the marketplace
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 ${idx <= step ? "text-[#03045E]" : "text-[#6B7280]"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 ${
                idx < step ? "bg-[#03045E] border-[#03045E] text-white" :
                idx === step ? "border-[#03045E] text-[#03045E] bg-white" :
                "border-[#CCCBD0] text-[#6B7280] bg-white"
              }`}>
                {idx < step ? <Check aria-hidden="true" className="w-[16px] h-[16px]" /> : idx + 1}
              </div>
              <span className="text-xs font-bold hidden sm:block">{label}</span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`h-0.5 w-8 ${idx < step ? "bg-[#03045E]" : "bg-[#CCCBD0]"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Error Banner */}
      {errors.length > 0 && (
        <div className="p-4 bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 rounded-[16px]">
          {errors.map((e, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#FF4747]">
              <AlertTriangle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" /> {e}
            </div>
          ))}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="p-4 bg-[rgba(52,191,135,0.12)] border border-[#34BF87]/30 rounded-[16px] text-xs text-[#34BF87] font-semibold">
          {success}
        </div>
      )}

      {/* Step 0: Basic Info */}
      {step === 0 && (
        <div className="bg-white border border-[#CCCBD0] rounded-[18px] p-6 space-y-5 shadow-sm">
          <h2 className="font-black text-[#171717]">Basic Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Product Name (EN) *</label>
              <input type="text" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                placeholder="e.g. Wireless Headphones" className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Product Name (SO) *</label>
              <input type="text" value={form.nameSo} onChange={(e) => setForm({ ...form, nameSo: e.target.value })}
                placeholder="magaca sheyga" className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">Category *</label>
            <CategorySelect
              value={form.categoryId}
              onChange={(val) => handleCategoryChange(val)}
              placeholder="— Select a category / Dooro qaybta —"
              required
            />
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
            <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Description (EN)</label>
            <textarea rows={3} value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
              placeholder="Describe the product in English..."
              className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Description (SO)</label>
            <textarea rows={3} value={form.descriptionSo} onChange={(e) => setForm({ ...form, descriptionSo: e.target.value })}
              placeholder="Sharrax sheyga Soomaali..."
              className="w-full p-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]" />
          </div>
        </div>
      )}

      {/* Step 1: Variants */}
      {step === 1 && (
        <div className="bg-white border border-[#CCCBD0] rounded-[18px] p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-[#171717]">Variants & SKUs</h2>
            <button onClick={addVariant} className="flex items-center gap-1.5 text-xs font-bold text-[#03045E] hover:underline">
              <Plus aria-hidden="true" className="w-[16px] h-[16px]" /> Add Variant
            </button>
          </div>

          <div className="p-3 bg-[#EFF4FF] rounded-xl text-xs text-[#03045E]">
            SKUs are auto-generated if left blank. Format: SHOP-CAT-PROD-VAR
          </div>

          <div className="space-y-4">
            {variants.map((v, idx) => (
              <div key={idx} className="p-4 bg-[#F4F5F7] rounded-[14px] border border-[#CCCBD0] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#171717]">Variant {idx + 1}</span>
                  {variants.length > 1 && (
                    <button aria-label="Remove variant" onClick={() => removeVariant(idx)} className="p-1 rounded hover:bg-[rgba(255,71,71,0.12)]">
                      <X aria-hidden="true" className="w-[16px] h-[16px] text-[#FF4747]" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-[#6B7280] uppercase mb-1">Price ($) *</label>
                    <input type="number" step="0.01" min="0.01" value={v.price}
                      onChange={(e) => updateVariant(idx, "price", e.target.value)}
                      placeholder="0.00" className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#6B7280] uppercase mb-1">Compare-at Price</label>
                    <input type="number" step="0.01" value={v.compareAtPrice}
                      onChange={(e) => updateVariant(idx, "compareAtPrice", e.target.value)}
                      placeholder="0.00 (optional)" className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#6B7280] uppercase mb-1">SKU (auto-generated if blank)</label>
                    <input type="text" value={v.sku} onChange={(e) => updateVariant(idx, "sku", e.target.value.toUpperCase())}
                      placeholder="AUTO-GENERATED" className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E] font-mono" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#6B7280] uppercase mb-1">Barcode (EAN-13/UPC-A)</label>
                    <input type="text" value={v.barcode} onChange={(e) => updateVariant(idx, "barcode", e.target.value)}
                      placeholder="Optional" className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]" />
                  </div>
                </div>

                {/* Dynamic Category Attributes */}
                {selectedCat && selectedCat.attributes.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {selectedCat.attributes.map((attr) => (
                      <div key={attr.key}>
                        <label className="block text-[10px] font-bold text-[#6B7280] uppercase mb-1">
                          {attr.labelEn} {attr.required && "*"}
                        </label>
                        {attr.type === "select" ? (
                          <select value={v.attributes[attr.key] || ""}
                            onChange={(e) => updateVariantAttr(idx, attr.key, e.target.value)}
                            className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none">
                            <option value="">—</option>
                            {attr.options.map((o) => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : attr.type === "boolean" ? (
                          <select value={v.attributes[attr.key] || ""}
                            onChange={(e) => updateVariantAttr(idx, attr.key, e.target.value)}
                            className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none">
                            <option value="">—</option>
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                          </select>
                        ) : (
                          <input type={attr.type === "number" ? "number" : attr.type === "date" ? "date" : "text"}
                            value={v.attributes[attr.key] || ""}
                            onChange={(e) => updateVariantAttr(idx, attr.key, e.target.value)}
                            placeholder={attr.labelSo}
                            className="w-full h-9 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Images & Submit */}
      {step === 2 && (
        <div className="bg-white border border-[#CCCBD0] rounded-[18px] p-6 space-y-5 shadow-sm">
          <h2 className="font-black text-[#171717]">Images & Review</h2>

          <div className="p-3 bg-[rgba(254,151,74,0.12)] border border-[#FE974A]/30 rounded-xl text-xs text-[#FE974A]">
            Images are stored on Hostinger VPS. Upload via /api/uploads/products and paste the returned URL below. The first image becomes the primary display image.
          </div>

          <div className="space-y-2">
            {imageUrls.map((url, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#6B7280] w-6">{idx + 1}</span>
                <input type="url" value={url} onChange={(e) => {
                  const next = [...imageUrls]; next[idx] = e.target.value; setImageUrls(next);
                }} placeholder="https://..." className="flex-1 h-9 px-3 text-xs border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]" />
                {imageUrls.length > 1 && (
                  <button aria-label="Remove image" onClick={() => setImageUrls((urls) => urls.filter((_, i) => i !== idx))} className="p-1.5 rounded hover:bg-[rgba(255,71,71,0.12)]">
                    <X aria-hidden="true" className="w-[16px] h-[16px] text-[#FF4747]" />
                  </button>
                )}
                {idx === 0 && <span className="text-[10px] font-bold text-[#03045E]">Primary</span>}
              </div>
            ))}
            <button onClick={() => setImageUrls((u) => [...u, ""])}
              className="w-full py-2 border border-dashed border-[#CCCBD0] rounded-xl text-xs font-bold text-[#6B7280] hover:border-[#03045E] hover:text-[#03045E] transition">
              + Add Image URL
            </button>
          </div>

          {/* Summary */}
          <div className="p-4 bg-[#F4F5F7] rounded-[14px] space-y-2 text-xs">
            <div className="font-black text-[#171717] mb-2">Submission Summary</div>
            <div className="text-[#6B7280]"><strong>Name:</strong> {form.nameEn} / {form.nameSo}</div>
            <div className="text-[#6B7280]"><strong>Category:</strong> {selectedCat?.nameEn || "—"}</div>
            <div className="text-[#6B7280]"><strong>Condition:</strong> {form.condition}</div>
            <div className="text-[#6B7280]"><strong>Variants:</strong> {variants.length}</div>
            <div className="text-[#6B7280]"><strong>Images:</strong> {imageUrls.filter((u) => u.trim()).length}</div>
            <div className="mt-2 p-2 bg-[#EFF4FF] rounded-lg text-[#03045E] font-semibold">
              This product will be submitted for admin approval. It will appear in the marketplace once approved.
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => step > 0 ? setStep((s) => s - 1) : router.push("/vendor/products")}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280] hover:text-[#171717] transition"
        >
          <ChevronLeft aria-hidden="true" className="w-[16px] h-[16px]" />
          {step === 0 ? "Cancel" : "Back"}
        </button>

        {step < STEPS.length - 1 ? (
          <button onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition shadow-sm">
            Next Step <ChevronRight aria-hidden="true" className="w-[16px] h-[16px]" />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#34BF87] text-white text-xs font-bold hover:bg-[#34BF87] transition shadow-sm disabled:opacity-60">
            {submitting ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <Check aria-hidden="true" className="w-[16px] h-[16px]" />}
            Submit for Approval
          </button>
        )}
      </div>
    </div>
  );
}
