"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguageStore } from "@/lib/i18n";
import {
  Camera,
  Home,
  Shirt,
  Sparkles,
  Wrench,
  Armchair,
} from "lucide-react";

export type CategoryItem = {
  id: string;
  name: string;
  nameSo?: string;
  slug: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
};

// Exact 6 categories aligned with database and brand.md
const SIX_CATEGORIES: CategoryItem[] = [
  {
    id: "cat-electronics",
    name: "Electronics",
    nameSo: "Elektarooniga",
    slug: "electronics-mobile",
    image: "/categories/ref-cat-1.jpg",
    icon: Camera,
  },
  {
    id: "cat-home",
    name: "Home & Kitchen",
    nameSo: "Guryaha & Jikada",
    slug: "home-living",
    image: "/categories/ref-cat-2.jpg",
    icon: Home,
  },
  {
    id: "cat-fashion",
    name: "Fashion",
    nameSo: "Dharka & Moodada",
    slug: "fashion-clothing",
    image: "/categories/ref-cat-3.jpg",
    icon: Shirt,
  },
  {
    id: "cat-skincare",
    name: "Skin Care",
    nameSo: "Daryeelka Maqaarka",
    slug: "beauty-fragrance",
    image: "/categories/ref-cat-4.jpg",
    icon: Sparkles,
  },
  {
    id: "cat-industrial",
    name: "Industrial",
    nameSo: "Qalabka Warshadaha",
    slug: "industrial",
    image: "/categories/ref-cat-5.jpg",
    icon: Wrench,
  },
  {
    id: "cat-office",
    name: "Office Products",
    nameSo: "Qalabka Xafiisyada",
    slug: "office-products",
    image: "/categories/ref-cat-6.jpg",
    icon: Armchair,
  },
];

export default function ShopByCategory() {
  const lang = useLanguageStore((state) => state.lang);
  const [categories, setCategories] = useState<CategoryItem[]>(SIX_CATEGORIES);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
            "electronics-mobile": Camera,
            "home-living": Home,
            "fashion-clothing": Shirt,
            "beauty-fragrance": Sparkles,
            "industrial": Wrench,
            "office-products": Armchair,
            "groceries-produce": Sparkles,
          };
          const imageMap: Record<string, string> = {
            "electronics-mobile": "/categories/ref-cat-1.jpg",
            "home-living": "/categories/ref-cat-2.jpg",
            "fashion-clothing": "/categories/ref-cat-3.jpg",
            "beauty-fragrance": "/categories/ref-cat-4.jpg",
            "industrial": "/categories/ref-cat-5.jpg",
            "office-products": "/categories/ref-cat-6.jpg",
            "groceries-produce": "/categories/ref-cat-groceries.jpg",
          };

          const topLevel = data.categories.filter((c: any) => !c.parentId);
          if (topLevel.length > 0) {
            const mapped: CategoryItem[] = topLevel.slice(0, 6).map((c: any, index: number) => ({
              id: c.id,
              name: c.nameEn,
              nameSo: c.nameSo,
              slug: c.slug,
              image: imageMap[c.slug] || `/categories/ref-cat-${(index % 6) + 1}.jpg`,
              icon: iconMap[c.slug] || Camera,
            }));
            setCategories(mapped);
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="w-full space-y-3.5" aria-labelledby="shop-by-category-heading">
      {/* Section Heading */}
      <div className="flex items-center justify-between">
        <h2
          id="shop-by-category-heading"
          className="text-xl sm:text-2xl font-black text-[#171717] dark:text-white tracking-tight"
        >
          {lang === "en" ? "Shop By Category" : "Ku Iibso Qaybaha"}
        </h2>
        <Link
          href="/categories"
          className="text-xs sm:text-sm font-bold text-[#03045E] hover:underline"
        >
          {lang === "en" ? "View All" : "Eeg Dhammaan"}
        </Link>
      </div>

      {/* 6-Column Grid across desktop: Clean brand.md styling, ZERO blur overlay */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-3.5">
        {categories.map((cat) => {
          const IconComponent = cat.icon;

          return (
            <Link
              key={cat.id || cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-[14px] bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] shadow-xs hover:-translate-y-1 hover:border-[#03045E] hover:shadow-lg transition-all duration-300"
            >
              {/* Crisp, natural product photography with ZERO blur colors */}
              <div className="relative w-full h-36 sm:h-40 bg-white dark:bg-[#1E1E1E] flex items-center justify-center p-2.5 overflow-hidden">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-contain p-1.5 transition-transform duration-300 ease-out group-hover:scale-105"
                  priority
                />
              </div>

              {/* Clean bottom bar using exact brand.md tokens (Pale Blue #EFF4FF, Primary Blue #03045E, Near Black #171717) */}
              <div className="p-2.5 sm:p-3 bg-[#F4F5F7] dark:bg-[#202020] border-t border-[#CCCBD0]/60 dark:border-[#3D3D3D] flex items-center gap-2">
                {/* Circular Icon badge in Anzaloti Pale Blue (#EFF4FF) with Primary Blue (#03045E) */}
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#EFF4FF] dark:bg-[#171717] text-[#03045E] border border-[#03045E]/25 flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#03045E] group-hover:text-white transition-colors duration-200">
                  <IconComponent className="w-3.5 h-3.5" />
                </div>

                {/* Category Title in Near Black (#171717) / White in Dark Mode */}
                <span className="font-bold text-xs sm:text-[13px] text-[#171717] dark:text-white group-hover:text-[#03045E] transition-colors leading-tight truncate">
                  {lang === "so" && cat.nameSo ? cat.nameSo : cat.name}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
