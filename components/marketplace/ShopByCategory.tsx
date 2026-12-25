"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getCategoryIcon } from "@/components/ui/category-icons";
import { useLanguageStore } from "@/lib/i18n";

export type CategoryItem = {
  id: string;
  name: string;
  nameSo: string;
  slug: string;
  image: string;
  description: string;
  descriptionSo: string;
  itemCountLabel: string;
  itemCountLabelSo: string;
  highlight: string;
  highlightSo: string;
  tags: string[];
  tagsSo: string[];
};

const CATEGORY_IMAGES: Record<string, string> = {
  "electronics-mobile": "/categories/cat-electronics.jpg",
  "home-living": "/categories/cat-home-kitchen.jpg",
  "fashion-clothing": "/categories/cat-fashion.jpg",
  "beauty-fragrance": "/categories/cat-skincare.jpg",
  industrial: "/categories/cat-industrial.jpg",
  "office-products": "/categories/cat-office.jpg",
  "groceries-produce": "/categories/ref-cat-groceries.jpg",
};

const EIGHT_CATEGORIES: CategoryItem[] = [
  {
    id: "cat-electronics",
    name: "Electronics",
    nameSo: "Elektarooniga",
    slug: "electronics-mobile",
    image: "/categories/ref-cat-1.jpg",
    description: "Smartphones, mirrorless cameras, studio headphones & tech gear.",
    descriptionSo: "Telefoonno casri ah, kaamirooyin, sameecado & qalab tiknoolaji.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Phones", "Cameras", "Audio"],
    tagsSo: ["Telefoonno", "Kaamiro", "Maqal"],
  },
  {
    id: "cat-home",
    name: "Home & Kitchen",
    nameSo: "Guryaha & Jikada",
    slug: "home-living",
    image: "/categories/ref-cat-2.jpg",
    description: "Stainless cookware, thermoses, dining sets & kitchen essentials.",
    descriptionSo: "Dheri bir ah, falaasado, maacuunta cuntada & agabka jikada.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Cookware", "Dining", "Storage"],
    tagsSo: ["Dheri", "Maacuun", "Kaydin"],
  },
  {
    id: "cat-fashion",
    name: "Fashion & Apparel",
    nameSo: "Dharka & Moodada",
    slug: "fashion-clothing",
    image: "/categories/ref-cat-3.jpg",
    description: "Tailored knitwear, leather bags, boots & everyday essentials.",
    descriptionSo: "Dhar casri ah, boorsooyin maqaar ah, kabo & labis tayo leh.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Apparel", "Footwear", "Bags"],
    tagsSo: ["Dhar", "Kabo", "Boorso"],
  },
  {
    id: "cat-skincare",
    name: "Skin Care & Beauty",
    nameSo: "Daryeelka Maqaarka",
    slug: "beauty-fragrance",
    image: "/categories/ref-cat-4.jpg",
    description: "Botanical serums, daily cleansers, moisturizers & natural oils.",
    descriptionSo: "Kareemka maqaarka, nadiifiye, saliid dabiici ah & barafuun.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Serums", "Cleansers", "Oils"],
    tagsSo: ["Kareem", "Nadiifiye", "Saliid"],
  },
  {
    id: "cat-industrial",
    name: "Industrial & Tools",
    nameSo: "Qalabka Warshadaha",
    slug: "industrial",
    image: "/categories/ref-cat-5.jpg",
    description: "Cordless power drills, workshop hardware & safety equipment.",
    descriptionSo: "Qalabka korontada, furayaal, qalabka dhismaha & badbaadada.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Power Tools", "Hardware", "Safety"],
    tagsSo: ["Qalab Koronto", "Biraha", "Badbaado"],
  },
  {
    id: "cat-office",
    name: "Office & Workspace",
    nameSo: "Qalabka Xafiisyada",
    slug: "office-products",
    image: "/categories/ref-cat-6.jpg",
    description: "Ergonomic mesh chairs, modern desks, task lamps & organizers.",
    descriptionSo: "Kuraas raaxo leh, miisas xafiis, nalal & qalabka maamulka.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Chairs", "Desks", "Lighting"],
    tagsSo: ["Kuraas", "Miisas", "Nalal"],
  },
  {
    id: "cat-sports",
    name: "Sports & Fitness",
    nameSo: "Ciyaaraha & Jimicsiga",
    slug: "sports-fitness",
    image: "/categories/ref-cat-7.jpg",
    description: "Free weights, training mats, hydration gear & athletic wear.",
    descriptionSo: "Biraha jimicsiga, gogosha yoga, dhalooyin & dharka ciyaaraha.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Weights", "Yoga", "Training"],
    tagsSo: ["Biraha", "Yoga", "Tababar"],
  },
  {
    id: "cat-groceries",
    name: "Groceries & Fresh Fruits",
    nameSo: "Khudaarta & Miraha Cusub",
    slug: "groceries-produce",
    image: "/categories/ref-cat-groceries.jpg",
    description: "Fresh Somali bananas, sweet papaya, apples, camel milk & organic produce.",
    descriptionSo: "Muus cusub, babaay macaan, tufaax, caano geel & khudaar dabiici ah.",
    itemCountLabel: "Browse products",
    itemCountLabelSo: "Eeg alaabta",
    highlight: "Verified merchants",
    highlightSo: "Ganacsato la hubiyay",
    tags: ["Fruits", "Dairy", "Organic"],
    tagsSo: ["Miro", "Caano", "Dabiici"],
  },
];

export function ShopByCategory() {
  const lang = useLanguageStore((state) => state.lang);
  const isSo = lang === "so";
  const [categories, setCategories] = useState<CategoryItem[]>(EIGHT_CATEGORIES);
  const [activeIdx, setActiveIdx] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok) return;
        const data = await res.json();
        const records = Array.isArray(data?.categories) ? data.categories : [];
        if (!cancelled && records.length > 0) {
          const topLevel = records.filter((category: any) => !category.parentId && (category._count?.products || 0) > 0);
          const live: CategoryItem[] = topLevel.map((category: any) => {
            const fallback = EIGHT_CATEGORIES.find((item) => item.slug === category.slug);
            const productCount = typeof category._count?.products === "number" ? category._count.products : 0;
            return {
              id: category.id,
              name: category.nameEn || fallback?.name || category.slug,
              nameSo: category.nameSo || fallback?.nameSo || category.nameEn,
              slug: category.slug,
              image: category.imageUrl || CATEGORY_IMAGES[category.slug] || fallback?.image || "",
              description: fallback?.description || "Products from verified Anzaloti merchants.",
              descriptionSo: fallback?.descriptionSo || "Alaab ka timid ganacsatada Anzaloti ee la hubiyay.",
              itemCountLabel: `${productCount} ${productCount === 1 ? "Product" : "Products"}`,
              itemCountLabelSo: `${productCount} Alaab`,
              highlight: fallback?.highlight || "Verified merchants",
              highlightSo: fallback?.highlightSo || "Ganacsato la hubiyay",
              tags: fallback?.tags || [],
              tagsSo: fallback?.tagsSo || [],
            };
          });
          if (live.length > 0) setCategories(live);
        }
      } catch {
        // Keep clean fallback categories
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="categories"
      className="py-12 md:py-16 bg-white dark:bg-[#242424] border-b border-[#CCCBD0] dark:border-[#3D3D3D]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-bold text-[#171717] dark:text-[#F4F5F7] tracking-tight leading-tight">
              {isSo ? "Ku Dukaameyso Qeybaha" : "Shop By Category"}
            </h2>
            <p className="mt-1.5 text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed max-w-2xl">
              {isSo
                ? "Sahmi qaybaha suuqa ee ganacsatada Anzaloti ee la hubiyay."
                : "Browse every shop category stocked by verified Anzaloti merchants."}
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#03045E] dark:text-[#E1EAFF] hover:underline shrink-0"
          >
            <span>{isSo ? "Eeg Dhammaan Qeybaha" : "View All Categories"}</span>
            <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
          </Link>
        </div>

        {/* 8-Card 4-Column Rich Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => {
            const IconComponent = getCategoryIcon(cat.slug);
            const isActive = idx === activeIdx;
            const title = isSo ? cat.nameSo : cat.name;
            const desc = isSo ? cat.descriptionSo : cat.description;
            const countLabel = isSo ? cat.itemCountLabelSo : cat.itemCountLabel;
            const highlight = isSo ? cat.highlightSo : cat.highlight;
            const tags = isSo ? cat.tagsSo : cat.tags;

            return (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`group flex flex-col rounded-xl bg-white dark:bg-[#242424] border transition-all duration-200 overflow-hidden ${
                  isActive
                    ? "border-[#03045E] dark:border-[#E1EAFF] shadow-[0_10px_28px_rgba(3,4,94,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                    : "border-[#CCCBD0] dark:border-[#3D3D3D] hover:border-[#03045E]/70 dark:hover:border-[#E1EAFF]/70"
                }`}
              >
                {/* Studio Photo Area */}
                <div className="media-frame relative h-48 sm:h-52 w-full overflow-hidden border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={title}
                      className="absolute inset-0 h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#F4F5F7] text-sm font-bold text-[#03045E]">
                      {title}
                    </div>
                  )}
                  {/* Product Count Pill */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/95 dark:bg-[#242424]/90 text-[#171717] dark:text-[#F4F5F7] border border-[#CCCBD0] dark:border-[#3D3D3D]">
                    {countLabel}
                  </span>
                  {/* Icon Badge */}
                  <span
                    className={`absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-[#03045E] text-white dark:bg-[#E1EAFF] dark:text-[#242424]"
                        : "bg-white/95 dark:bg-[#242424]/90 text-[#03045E] dark:text-[#E1EAFF] border border-[#CCCBD0] dark:border-[#3D3D3D]"
                    }`}
                  >
                    <IconComponent aria-hidden="true" className="w-[16px] h-[16px]" />
                  </span>
                </div>

                {/* Rich Info Body */}
                <div className="flex flex-col flex-1 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`text-[16px] sm:text-[17px] font-bold leading-snug transition-colors ${
                        isActive
                          ? "text-[#03045E] dark:text-[#E1EAFF]"
                          : "text-[#171717] dark:text-[#F4F5F7] group-hover:text-[#03045E] dark:group-hover:text-[#E1EAFF]"
                      }`}
                    >
                      {title}
                    </h3>
                  </div>

                  <p className="mt-1.5 text-[13px] text-[#6B7280] dark:text-[#9A9FA5] leading-relaxed line-clamp-2">
                    {desc}
                  </p>

                  {/* Subcategory Tags */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-[#F4F5F7] dark:bg-[#242424] text-[11px] font-medium text-[#6B7280] dark:text-[#CCCBD0]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer Meta + Browse CTA */}
                  <div className="mt-auto pt-4 border-t border-[#F4F5F7] dark:border-[#3D3D3D] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 min-w-0 text-[11px] font-medium text-[#6B7280] dark:text-[#9A9FA5]">
                      <ShieldCheck aria-hidden="true" className="w-[16px] h-[16px] text-[#03045E] dark:text-[#E1EAFF] shrink-0" />
                      <span className="truncate">{highlight}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#03045E] dark:text-[#E1EAFF] shrink-0 group-hover:translate-x-0.5 transition-transform">
                      <span>{isSo ? "Sahmi" : "Browse"}</span>
                      <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ShopByCategory;
