"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, MapPin, Store } from "lucide-react";

export type ShopCardData = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  location: string;
  city?: string | null;
  category?: string;
  categorySo?: string;
  productsCount: number;
  branchesCount: number;
  isVerified?: boolean;
};

const FOLLOW_KEY = "anzaloti_followed_shops";

function shopInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "AZ"
  );
}

function readFollowedShops(): string[] {
  try {
    const stored = localStorage.getItem(FOLLOW_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function ShopCard({
  shop,
  lang,
}: {
  shop: ShopCardData;
  lang: "en" | "so";
}) {
  const [following, setFollowing] = useState(false);
  const place = shop.location || shop.city || "";

  useEffect(() => {
    setFollowing(readFollowedShops().includes(shop.id));
  }, [shop.id]);

  function toggleFollow() {
    const current = readFollowedShops();
    const next = current.includes(shop.id)
      ? current.filter((id) => id !== shop.id)
      : [...current, shop.id];
    localStorage.setItem(FOLLOW_KEY, JSON.stringify(next));
    setFollowing(next.includes(shop.id));
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#CCCBD0] bg-white shadow-sm transition hover:border-[#03045E]/50 hover:shadow-md dark:border-[#3D3D3D] dark:bg-[#242424]">
      <Link href={`/shop/${shop.slug}`} className="media-frame relative block h-40 w-full">
        <Image
          src={shop.imageUrl || "/shops/shop-bakaara.jpg"}
          alt={shop.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-center"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#03045E] text-sm font-black text-white">
            {shopInitials(shop.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/shop/${shop.slug}`} className="min-w-0">
                <h2 className="flex items-center gap-1.5 text-[15px] font-bold leading-snug text-[#171717] dark:text-white">
                  <span className="truncate">{shop.name}</span>
                  {shop.isVerified && (
                    <BadgeCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-[#34BF87]" />
                  )}
                </h2>
              </Link>
              {shop.isVerified && (
                <span className="shrink-0 rounded-full bg-[#EFF4FF] px-2 py-0.5 text-[11px] font-bold text-[#03045E] dark:bg-[#03045E]/30 dark:text-[#E1EAFF]">
                  {lang === "en" ? "Verified" : "La Hubiyay"}
                </span>
              )}
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6B7280] dark:text-[#9A9FA5]">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#03045E] dark:text-[#E1EAFF]" />
              <span className="truncate">{place || shop.location}</span>
            </p>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#6B7280] dark:text-[#9A9FA5]">
          {shop.description ||
            (lang === "en"
              ? "Verified Anzaloti merchant with products ready to order."
              : "Ganacsade Anzaloti ah oo leh badeecooyin diyaar u ah dalbashada.")}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#6B7280] dark:text-[#9A9FA5]">
          <span>
            {shop.productsCount} {lang === "en" ? (shop.productsCount === 1 ? "product" : "products") : "badeeco"}
          </span>
          <span>
            {shop.branchesCount} {lang === "en" ? (shop.branchesCount === 1 ? "branch" : "branches") : "laan"}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Link
            href={`/shop/${shop.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#03045E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#020344]"
          >
            <Store aria-hidden="true" className="h-4 w-4" />
            <span>{lang === "en" ? "Visit Shop" : "Booqo Dukaanka"}</span>
          </Link>
          <button
            type="button"
            onClick={toggleFollow}
            className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
              following
                ? "border-[#03045E] bg-[#EFF4FF] text-[#03045E] dark:border-[#E1EAFF] dark:bg-[#03045E]/30 dark:text-white"
                : "border-[#CCCBD0] bg-white text-[#171717] hover:border-[#03045E] dark:border-[#3D3D3D] dark:bg-[#242424] dark:text-white"
            }`}
          >
            {following ? (lang === "en" ? "Following" : "Raacaysaa") : lang === "en" ? "Follow" : "Raac"}
          </button>
        </div>
      </div>
    </article>
  );
}
