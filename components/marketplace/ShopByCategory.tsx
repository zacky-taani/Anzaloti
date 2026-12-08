"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Home,
  Shirt,
  Sparkles,
  Wrench,
  Armchair,
  Dumbbell,
  Apple,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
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
  icon: React.ComponentType<{ className?: string }>;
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
    itemCountLabel: "140+ Products",
    itemCountLabelSo: "140+ Alaab",
    highlight: "Verified Tech • Warranty",
    highlightSo: "Tiknoolaji La Hubiyay • Damaanad",
    tags: ["Phones", "Cameras", "Audio"],
    tagsSo: ["Telefoonno", "Kaamiro", "Maqal"],
    icon: Camera,
  },
  {
    id: "cat-home",
    name: "Home & Kitchen",
    nameSo: "Guryaha & Jikada",
    slug: "home-living",
    image: "/categories/ref-cat-2.jpg",
    description: "Stainless cookware, thermoses, dining sets & kitchen essentials.",
    descriptionSo: "Dheri bir ah, falaasado, maacuunta cuntada & agabka jikada.",
    itemCountLabel: "210+ Products",
    itemCountLabelSo: "210+ Alaab",
    highlight: "Top Quality • Fast Delivery",
    highlightSo: "Tayo Sare • Gaarsiin Degdeg",
    tags: ["Cookware", "Dining", "Storage"],
    tagsSo: ["Dheri", "Maacuun", "Kaydin"],
    icon: Home,
  },
  {
    id: "cat-fashion",
    name: "Fashion & Apparel",
    nameSo: "Dharka & Moodada",
    slug: "fashion-clothing",
    image: "/categories/ref-cat-3.jpg",
    description: "Tailored knitwear, leather bags, boots & everyday essentials.",
    descriptionSo: "Dhar casri ah, boorsooyin maqaar ah, kabo & labis tayo leh.",
    itemCountLabel: "320+ Products",
    itemCountLabelSo: "320+ Alaab",
    highlight: "New Arrivals • Authentic",
    highlightSo: "Cusub • Asli La Hubiyay",
    tags: ["Apparel", "Footwear", "Bags"],
    tagsSo: ["Dhar", "Kabo", "Boorso"],
    icon: Shirt,
  },
  {
    id: "cat-skincare",
    name: "Skin Care & Beauty",
    nameSo: "Daryeelka Maqaarka",
    slug: "beauty-fragrance",
    image: "/categories/ref-cat-4.jpg",
    description: "Botanical serums, daily cleansers, moisturizers & natural oils.",
    descriptionSo: "Kareemka maqaarka, nadiifiye, saliid dabiici ah & barafuun.",
    itemCountLabel: "185+ Products",
    itemCountLabelSo: "185+ Alaab",
    highlight: "100% Original • Sealed",
    highlightSo: "100% Asli • Xiran",
    tags: ["Serums", "Cleansers", "Oils"],
    tagsSo: ["Kareem", "Nadiifiye", "Saliid"],
    icon: Sparkles,
  },
  {
    id: "cat-industrial",
    name: "Industrial & Tools",
    nameSo: "Qalabka Warshadaha",
    slug: "industrial",
    image: "/categories/ref-cat-5.jpg",
    description: "Cordless power drills, workshop hardware & safety equipment.",
    descriptionSo: "Qalabka korontada, furayaal, qalabka dhismaha & badbaadada.",
    itemCountLabel: "95+ Products",
    itemCountLabelSo: "95+ Alaab",
    highlight: "Heavy Duty • Pro Grade",
    highlightSo: "Awood Badan • Tayo Xirfadeed",
    tags: ["Power Tools", "Hardware", "Safety"],
    tagsSo: ["Qalab Koronto", "Biraha", "Badbaado"],
    icon: Wrench,
  },
  {
    id: "cat-office",
    name: "Office & Workspace",
    nameSo: "Qalabka Xafiisyada",
    slug: "office-products",
    image: "/categories/ref-cat-6.jpg",
    description: "Ergonomic mesh chairs, modern desks, task lamps & organizers.",
    descriptionSo: "Kuraas raaxo leh, miisas xafiis, nalal & qalabka maamulka.",
    itemCountLabel: "120+ Products",
    itemCountLabelSo: "120+ Alaab",
    highlight: "B2B Ready • Bulk Orders",
    highlightSo: "Xafiisyo • Dalab Jumlo",
    tags: ["Chairs", "Desks", "Lighting"],
    tagsSo: ["Kuraas", "Miisas", "Nalal"],
    icon: Armchair,
  },
  {
    id: "cat-sports",
    name: "Sports & Fitness",
    nameSo: "Ciyaaraha & Jimicsiga",
    slug: "sports-fitness",
    image: "/categories/ref-cat-7.jpg",
    description: "Free weights, training mats, hydration gear & athletic wear.",
    descriptionSo: "Biraha jimicsiga, gogosha yoga, dhalooyin & dharka ciyaaraha.",
    itemCountLabel: "110+ Products",
    itemCountLabelSo: "110+ Alaab",
    highlight: "In Stock • Same-Day Dispatch",
    highlightSo: "Diyaar • Diris Maanta",
    tags: ["Weights", "Yoga", "Training"],
    tagsSo: ["Biraha", "Yoga", "Tababar"],
    icon: Dumbbell,
  },
  {
    id: "cat-groceries",
    name: "Groceries & Fresh Fruits",
    nameSo: "Khudaarta & Miraha Cusub",
    slug: "groceries-produce",
    image: "/categories/ref-cat-groceries.jpg",
    description: "Fresh Somali bananas, sweet papaya, apples, camel milk & organic produce.",
    descriptionSo: "Muus cusub, babaay macaan, tufaax, caano geel & khudaar dabiici ah.",
    itemCountLabel: "240+ Products",
    itemCountLabelSo: "240+ Alaab",
    highlight: "Farm Fresh • Same-Day",
    highlightSo: "Beerta Kasoo Go'ay • Maanta",
    tags: ["Fruits", "Dairy", "Organic"],
    tagsSo: ["Miro", "Caano", "Dabiici"],
    icon: Apple,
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
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          const topLevel = data.filter((c: any) => !c.parentId);
          if (topLevel.length > 0) {
            const merged: CategoryItem[] = EIGHT_CATEGORIES.map((fallback, index) => {
              const matched =
                topLevel.find(
                  (c: any) =>
                    c.slug === fallback.slug ||
                    c.name?.toLowerCase() === fallback.name.toLowerCase()
                ) || topLevel[index];

              if (!matched) return fallback;

              const productCount = matched._count?.products;
              return {
                ...fallback,
                id: matched.id || fallback.id,
                name: matched.name || fallback.name,
                nameSo: matched.nameSo || fallback.nameSo,
                slug: matched.slug || fallback.slug,
                itemCountLabel:
                  typeof productCount === "number" && productCount > 0
                    ? `${productCount} ${productCount === 1 ? "Product" : "Products"}`
                    : fallback.itemCountLabel,
                itemCountLabelSo:
                  typeof productCount === "number" && productCount > 0
                    ? `${productCount} Alaab`
                    : fallback.itemCountLabelSo,
              };
            });
            setCategories(merged);
          }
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
      className="py-12 md:py-16 bg-white dark:bg-[#0D0D0F] border-b border-[#E5E7EB] dark:border-[#222226]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-bold text-[#171717] dark:text-[#F4F5F7] tracking-tight leading-tight">
              {isSo ? "Ku Dukaameyso Qeybaha" : "Shop By Category"}
            </h2>
            <p className="mt-1.5 text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed max-w-2xl">
              {isSo
                ? "Sahmi 8 qeybood oo waaweyn oo leh alaabooyin la hubiyay, damaanad cad, iyo gaarsiin degdeg ah."
                : "Explore 8 curated departments stocked by verified Anzaloti merchants with clear warranties and fast local delivery."}
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#03045E] dark:text-[#7B83EB] hover:underline shrink-0"
          >
            <span>{isSo ? "Eeg Dhammaan Qeybaha" : "View All Categories"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 8-Card 4-Column Rich Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => {
            const IconComponent = cat.icon;
            const isActive = idx === activeIdx;
            const title = isSo ? cat.nameSo : cat.name;
            const desc = isSo ? cat.descriptionSo : cat.description;
            const countLabel = isSo ? cat.itemCountLabelSo : cat.itemCountLabel;
            const highlight = isSo ? cat.highlightSo : cat.highlight;
            const tags = isSo ? cat.tagsSo : cat.tags;

            return (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`group flex flex-col rounded-xl bg-white dark:bg-[#111113] border transition-all duration-200 overflow-hidden ${
                  isActive
                    ? "border-[#03045E] dark:border-[#7B83EB] shadow-[0_10px_28px_rgba(3,4,94,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                    : "border-[#E5E7EB] dark:border-[#222226] hover:border-[#03045E]/70 dark:hover:border-[#7B83EB]/70"
                }`}
              >
                {/* Studio Photo Area */}
                <div className="relative h-48 sm:h-52 w-full bg-white flex items-center justify-center p-4 overflow-hidden border-b border-[#E5E7EB] dark:border-[#222226]">
                  <img
                    src={cat.image}
                    alt={title}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {/* Product Count Pill */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/95 dark:bg-[#0D0D0F]/90 text-[#171717] dark:text-[#F4F5F7] border border-[#E5E7EB] dark:border-[#2A2A32]">
                    {countLabel}
                  </span>
                  {/* Icon Badge */}
                  <span
                    className={`absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-[#03045E] text-white dark:bg-[#7B83EB] dark:text-[#0D0D0F]"
                        : "bg-white/95 dark:bg-[#0D0D0F]/90 text-[#03045E] dark:text-[#7B83EB] border border-[#E5E7EB] dark:border-[#2A2A32]"
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </span>
                </div>

                {/* Rich Info Body */}
                <div className="flex flex-col flex-1 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`text-[16px] sm:text-[17px] font-bold leading-snug transition-colors ${
                        isActive
                          ? "text-[#03045E] dark:text-[#7B83EB]"
                          : "text-[#171717] dark:text-[#F4F5F7] group-hover:text-[#03045E] dark:group-hover:text-[#7B83EB]"
                      }`}
                    >
                      {title}
                    </h3>
                  </div>

                  <p className="mt-1.5 text-[13px] text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed line-clamp-2">
                    {desc}
                  </p>

                  {/* Subcategory Tags */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-[#F4F5F7] dark:bg-[#1C1C21] text-[11px] font-medium text-[#4B5563] dark:text-[#D1D5DB]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer Meta + Browse CTA */}
                  <div className="mt-auto pt-4 border-t border-[#F0F1F4] dark:border-[#222226] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 min-w-0 text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#03045E] dark:text-[#7B83EB] shrink-0" />
                      <span className="truncate">{highlight}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#03045E] dark:text-[#7B83EB] shrink-0 group-hover:translate-x-0.5 transition-transform">
                      <span>{isSo ? "Sahmi" : "Browse"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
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
