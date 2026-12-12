"use client";

import React, { useEffect, useState } from "react";
import { Folder, Loader2 } from "lucide-react";

export interface CategoryOption {
  id: string;
  nameEn: string;
  nameSo: string;
  slug: string;
  parentId?: string | null;
  requiresBatchExpiry?: boolean;
}

interface CategorySelectProps {
  value?: string;
  onChange?: (value: string, category?: CategoryOption) => void;
  placeholder?: string;
  allowAll?: boolean;
  allLabel?: string;
  allValue?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
  lang?: "en" | "so";
  displayMode?: "both" | "en" | "so";
  valueKey?: "id" | "slug";
  showIcon?: boolean;
}

export default function CategorySelect({
  value = "",
  onChange,
  placeholder = "— Select a category —",
  allowAll = false,
  allLabel = "All Categories",
  allValue = "",
  required = false,
  disabled = false,
  className = "",
  id,
  name,
  lang = "en",
  displayMode = "both",
  valueKey = "id",
  showIcon = false,
}: CategorySelectProps) {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchCategories() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/categories", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load categories");
        }
        if (isMounted) {
          setCategories(data.categories || []);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Error loading categories");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedVal = e.target.value;
    const cat = categories.find((c) =>
      valueKey === "slug" ? c.slug === selectedVal : c.id === selectedVal
    );
    onChange?.(selectedVal, cat);
  };

  const formatName = (cat: CategoryOption) => {
    if (displayMode === "en") return cat.nameEn;
    if (displayMode === "so") return cat.nameSo;
    return `${cat.nameEn} / ${cat.nameSo}`;
  };

  const baseSelectClasses =
    "w-full h-10 px-3 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none transition focus:border-[#03045E] dark:focus:border-[#03045E] disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className={`relative ${showIcon ? "flex items-center" : ""}`}>
      {showIcon && (
        <Folder aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] absolute left-3 pointer-events-none" />
      )}
      <select
        id={id}
        name={name}
        value={value}
        onChange={handleChange}
        required={required}
        disabled={disabled || loading}
        className={`${baseSelectClasses} ${showIcon ? "pl-9" : ""} ${className}`}
      >
        {allowAll && <option value={allValue}>{allLabel}</option>}
        {!allowAll && <option value="">{placeholder}</option>}

        {loading && <option disabled>Loading categories...</option>}

        {error && <option disabled>{error}</option>}

        {!loading &&
          !error &&
          categories.map((cat) => {
            const optVal = valueKey === "slug" ? cat.slug : cat.id;
            return (
              <option key={cat.id} value={optVal}>
                {formatName(cat)}
              </option>
            );
          })}
      </select>
      {loading && (
        <Loader2 aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] animate-spin motion-reduce:animate-none absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none" />
      )}
    </div>
  );
}
