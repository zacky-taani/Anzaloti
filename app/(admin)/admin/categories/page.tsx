"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Tag, Plus, Pencil, Trash2, ChevronRight, RefreshCw, X, Check,
  ChevronDown, ChevronUp, AlertTriangle
} from "lucide-react";

interface CategoryAttribute {
  id: string;
  key: string;
  labelEn: string;
  labelSo: string;
  type: string;
  required: boolean;
  options: string[];
}

interface Category {
  id: string;
  nameEn: string;
  nameSo: string;
  slug: string;
  parentId: string | null;
  requiresBatchExpiry: boolean;
  attributes: CategoryAttribute[];
  subcategories: Category[];
  createdAt: string;
}

const ATTRIBUTE_TYPES = ["text", "number", "select", "boolean", "date"];

function AttributeRow({
  attr,
  onRemove,
  onChange,
}: {
  attr: { key: string; labelEn: string; labelSo: string; type: string; required: boolean; options: string };
  onRemove: () => void;
  onChange: (field: string, value: string | boolean) => void;
}) {
  return (
    <div className="p-3 bg-[#F4F5F7] rounded-xl space-y-2 border border-[#CCCBD0]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#171717]">Attribute</span>
        <button aria-label="Remove attribute" onClick={onRemove} className="p-1 rounded hover:bg-[rgba(255,71,71,0.12)]">
          <X aria-hidden="true" className="w-[16px] h-[16px] text-[#FF4747]" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={attr.key}
          onChange={(e) => onChange("key", e.target.value)}
          placeholder="Key (e.g. size)"
          className="h-8 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]"
        />
        <select
          value={attr.type}
          onChange={(e) => onChange("type", e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none"
        >
          {ATTRIBUTE_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <input
          type="text"
          value={attr.labelEn}
          onChange={(e) => onChange("labelEn", e.target.value)}
          placeholder="Label EN"
          className="h-8 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]"
        />
        <input
          type="text"
          value={attr.labelSo}
          onChange={(e) => onChange("labelSo", e.target.value)}
          placeholder="Label SO (Somali)"
          className="h-8 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]"
        />
      </div>
      {attr.type === "select" && (
        <input
          type="text"
          value={attr.options}
          onChange={(e) => onChange("options", e.target.value)}
          placeholder="Options (comma-separated): S, M, L, XL"
          className="w-full h-8 px-2.5 text-xs bg-white border border-[#CCCBD0] rounded-lg outline-none focus:border-[#03045E]"
        />
      )}
      <label className="flex items-center gap-2 text-xs text-[#6B7280]">
        <input
          type="checkbox"
          checked={attr.required}
          onChange={(e) => onChange("required", e.target.checked)}
          className="accent-[#03045E]"
        />
        Required field
      </label>
    </div>
  );
}

const blankAttr = () => ({ key: "", labelEn: "", labelSo: "", type: "text", required: false, options: "" });

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Create/Edit form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    nameEn: "", nameSo: "", parentId: "", requiresBatchExpiry: false,
  });
  const [attrs, setAttrs] = useState<ReturnType<typeof blankAttr>[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (data.success) setCategories(data.categories);
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ nameEn: "", nameSo: "", parentId: "", requiresBatchExpiry: false });
    setAttrs([]);
    setMsg(null);
    setShowForm(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setForm({
      nameEn: cat.nameEn, nameSo: cat.nameSo,
      parentId: cat.parentId || "", requiresBatchExpiry: cat.requiresBatchExpiry,
    });
    setAttrs(cat.attributes.map((a) => ({
      key: a.key, labelEn: a.labelEn, labelSo: a.labelSo,
      type: a.type, required: a.required, options: a.options.join(", "),
    })));
    setMsg(null);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.nameEn.trim() || !form.nameSo.trim()) {
      setMsg({ type: "error", text: "Both English and Somali names are required." });
      return;
    }
    setSaving(true);
    setMsg(null);

    const payload = {
      nameEn: form.nameEn.trim(),
      nameSo: form.nameSo.trim(),
      parentId: form.parentId || null,
      requiresBatchExpiry: form.requiresBatchExpiry,
      attributes: attrs
        .filter((a) => a.key.trim())
        .map((a) => ({
          key: a.key.trim().toLowerCase().replace(/\s+/g, "_"),
          labelEn: a.labelEn,
          labelSo: a.labelSo,
          type: a.type,
          required: a.required,
          options: a.type === "select" ? a.options.split(",").map((o) => o.trim()).filter(Boolean) : [],
        })),
    };

    try {
      let res: Response;
      if (editingId) {
        res = await fetch(`/api/categories/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (data.success) {
        setMsg({ type: "success", text: data.message });
        setTimeout(() => { setShowForm(false); fetchCategories(); }, 1200);
      } else {
        setMsg({ type: "error", text: data.error });
      }
    } catch {
      setMsg({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setDeleteId(null);
        fetchCategories();
      }
    } catch (e) { console.error(e); }
    finally { setDeleting(false); }
  };

  const topLevel = categories.filter((c) => !c.parentId);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
            Category Builder
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Build the product taxonomy: hierarchy, bilingual names, and dynamic attribute schemas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button aria-label="Refresh categories"
            onClick={fetchCategories}
            className="p-2.5 rounded-xl border border-[#CCCBD0] hover:bg-[#F4F5F7] text-[#6B7280] transition"
          >
            <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition shadow-sm"
          >
            <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
            New Category
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#6B7280] uppercase mb-1">Total Categories</div>
          <div className="text-2xl font-black text-[#171717]">{categories.length}</div>
        </div>
        <div className="p-4 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#6B7280] uppercase mb-1">Top-Level</div>
          <div className="text-2xl font-black text-[#03045E]">{topLevel.length}</div>
        </div>
        <div className="p-4 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#6B7280] uppercase mb-1">Subcategories</div>
          <div className="text-2xl font-black text-[#FE974A]">{categories.filter((c) => c.parentId).length}</div>
        </div>
        <div className="p-4 bg-white border border-[#CCCBD0] rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#6B7280] uppercase mb-1">With Attributes</div>
          <div className="text-2xl font-black text-[#34BF87]">{categories.filter((c) => c.attributes.length > 0).length}</div>
        </div>
      </div>

      {/* Categories List */}
      <div className="bg-white rounded-[18px] border border-[#CCCBD0] overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <RefreshCw aria-hidden="true" className="w-[24px] h-[24px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
          </div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center">
            <Tag aria-hidden="true" className="w-[32px] h-[32px] text-[#CCCBD0] mx-auto mb-4" />
            <h3 className="font-bold text-[#171717]">No categories yet</h3>
            <p className="text-sm text-[#6B7280] mt-1">Create your first category to enable product listings</p>
            <button onClick={openCreate} className="mt-4 px-4 py-2 rounded-xl bg-[#03045E] text-white text-xs font-bold">
              + Create Category
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#CCCBD0]">
            {topLevel.map((cat) => (
              <div key={cat.id}>
                <div className="p-4 flex items-center gap-4 hover:bg-[#F4F5F7] transition">
                  <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] flex items-center justify-center shrink-0">
                    <Tag aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#171717]">{cat.nameEn}</div>
                    <div className="text-xs text-[#6B7280]">{cat.nameSo} · /{cat.slug}</div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {cat.attributes.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#EFF4FF] text-[#03045E] font-bold">
                          {cat.attributes.length} attr{cat.attributes.length !== 1 ? "s" : ""}
                        </span>
                      )}
                      {cat.requiresBatchExpiry && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[rgba(254,151,74,0.12)] text-[#FE974A] font-bold">
                          Batch/Expiry
                        </span>
                      )}
                      {cat.subcategories.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F4F5F7] text-[#6B7280] font-bold">
                          {cat.subcategories.length} sub
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button aria-label="Edit category"
                      onClick={() => openEdit(cat)}
                      className="p-2 rounded-lg border border-[#CCCBD0] text-[#6B7280] hover:text-[#03045E] hover:border-[#03045E] transition"
                    >
                      <Pencil aria-hidden="true" className="w-[16px] h-[16px]" />
                    </button>
                    <button aria-label="Delete category"
                      onClick={() => setDeleteId(cat.id)}
                      className="p-2 rounded-lg border border-[#CCCBD0] text-[#6B7280] hover:text-[#FF4747] hover:border-[#FF4747] transition"
                    >
                      <Trash2 aria-hidden="true" className="w-[16px] h-[16px]" />
                    </button>
                    {cat.subcategories.length > 0 && (
                      <button aria-label="Toggle subcategories"
                        onClick={() => setExpandedId(expandedId === cat.id ? null : cat.id)}
                        className="p-2 rounded-lg border border-[#CCCBD0] text-[#6B7280] transition"
                      >
                        {expandedId === cat.id ? <ChevronUp aria-hidden="true" className="w-[16px] h-[16px]" /> : <ChevronDown aria-hidden="true" className="w-[16px] h-[16px]" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Subcategories */}
                {expandedId === cat.id && cat.subcategories.map((sub) => (
                  <div key={sub.id} className="pl-10 pr-4 py-3 flex items-center gap-3 bg-[#F4F5F7] border-t border-[#CCCBD0]">
                    <ChevronRight aria-hidden="true" className="w-[16px] h-[16px] text-[#CCCBD0] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#171717]">{sub.nameEn}</div>
                      <div className="text-xs text-[#6B7280]">{sub.nameSo} · /{sub.slug}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button aria-label="Edit subcategory" onClick={() => openEdit(sub)} className="p-1.5 rounded-lg border border-[#CCCBD0] text-[#6B7280] hover:text-[#03045E] hover:border-[#03045E] transition">
                        <Pencil aria-hidden="true" className="w-[16px] h-[16px]" />
                      </button>
                      <button aria-label="Delete subcategory" onClick={() => setDeleteId(sub.id)} className="p-1.5 rounded-lg border border-[#CCCBD0] text-[#6B7280] hover:text-[#FF4747] hover:border-[#FF4747] transition">
                        <Trash2 aria-hidden="true" className="w-[16px] h-[16px]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Form Drawer/Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-[#171717]/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[24px] w-full max-w-lg my-4 shadow-xl border border-[#CCCBD0]">
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black text-[#171717]">
                  {editingId ? "Edit Category" : "New Category"}
                </h3>
                <button aria-label="Close category form" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-[#F4F5F7]">
                  <X aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)]" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Names */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Name (English) *</label>
                    <input
                      type="text"
                      value={form.nameEn}
                      onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                      placeholder="e.g. Electronics"
                      className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Name (Somali) *</label>
                    <input
                      type="text"
                      value={form.nameSo}
                      onChange={(e) => setForm({ ...form, nameSo: e.target.value })}
                      placeholder="e.g. Elektarooniga"
                      className="w-full h-10 px-3 text-xs border border-[#CCCBD0] rounded-xl outline-none focus:border-[#03045E]"
                    />
                  </div>
                </div>

                {/* Parent */}
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">Parent Category (optional)</label>
                  <select
                    value={form.parentId}
                    onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                    className="w-full h-10 px-3 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  >
                    <option value="">— Top-level category —</option>
                    {topLevel.filter((c) => c.id !== editingId).map((c) => (
                      <option key={c.id} value={c.id}>{c.nameEn} / {c.nameSo}</option>
                    ))}
                  </select>
                </div>

                {/* Batch/Expiry Toggle */}
                <label className="flex items-center gap-3 p-3 bg-[#F4F5F7] rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.requiresBatchExpiry}
                    onChange={(e) => setForm({ ...form, requiresBatchExpiry: e.target.checked })}
                    className="w-4 h-4 accent-[#03045E]"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#171717]">Requires Batch & Expiry Date Tracking</div>
                    <div className="text-[11px] text-[#6B7280]">Enable for food, medicine, cosmetics categories</div>
                  </div>
                </label>

                {/* Dynamic Attributes */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-[#171717] uppercase">Dynamic Attributes</label>
                    <button
                      onClick={() => setAttrs((prev) => [...prev, blankAttr()])}
                      className="flex items-center gap-1 text-xs font-bold text-[#03045E] hover:underline"
                    >
                      <Plus aria-hidden="true" className="w-[16px] h-[16px]" /> Add Attribute
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {attrs.map((attr, idx) => (
                      <AttributeRow
                        key={idx}
                        attr={attr}
                        onRemove={() => setAttrs((prev) => prev.filter((_, i) => i !== idx))}
                        onChange={(field, value) =>
                          setAttrs((prev) =>
                            prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a))
                          )
                        }
                      />
                    ))}
                    {attrs.length === 0 && (
                      <p className="text-xs text-[#6B7280] text-center py-3">
                        No attributes. Click &quot;Add Attribute&quot; to build dynamic product fields.
                      </p>
                    )}
                  </div>
                </div>

                {msg && (
                  <div className={`p-3 rounded-xl text-xs ${msg.type === "success" ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"}`}>
                    {msg.text}
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setShowForm(false)}
                    className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold disabled:opacity-60 hover:bg-[#020344] transition"
                  >
                    {saving ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <Check aria-hidden="true" className="w-[16px] h-[16px]" />}
                    {editingId ? "Save Changes" : "Create Category"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-[#171717]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-sm w-full p-6 shadow-xl border border-[#CCCBD0]">
            <AlertTriangle aria-hidden="true" className="w-[32px] h-[32px] text-[#FF4747] mx-auto mb-3" />
            <h3 className="text-base font-black text-[#171717] text-center mb-2">Delete Category?</h3>
            <p className="text-xs text-[#6B7280] text-center mb-5">
              This will also delete all subcategories and their attributes. Products linked to this category will lose their category assignment.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeleteId(null)} className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] text-xs font-bold text-[#6B7280]">Cancel</button>
              <button
                onClick={() => handleDelete(deleteId)}
                disabled={deleting}
                className="px-5 py-2.5 rounded-xl bg-[#FF4747] text-white text-xs font-bold disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
