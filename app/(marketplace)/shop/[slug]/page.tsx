"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import { BadgeCheck, MapPin, LoaderCircle, ShoppingCart } from "lucide-react";
import { TrustBadgeIcon } from "@/components/ui/TrustBadgeIcon";

type ShopProduct = {
  id: string;
  slug?: string | null;
  nameEn: string;
  nameSo?: string | null;
  minPrice: number;
  primaryImage: string;
  defaultVariantId?: string | null;
  defaultBranchId?: string | null;
  defaultBranchName?: string | null;
};

export default function ShopStorefrontPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const lang = useLanguageStore((state) => state.lang);
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState<any>(null);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);

  const fetchShopData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace/shops/${slug}`);
      const data = await res.json();
      if (data.success && data.shop) {
        setShop(data.shop);
        setProducts(data.products || []);
      } else {
        setShop(null);
        setProducts([]);
      }
    } catch {
      setShop(null);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) fetchShopData();
  }, [slug, fetchShopData]);

  function addToCart(product: ShopProduct) {
    if (!product.defaultVariantId || !product.defaultBranchId || !shop) return;
    try {
      const stored = localStorage.getItem("anzaloti_checkout_items");
      const list = stored ? JSON.parse(stored) : [];
      const existing = list.find((item: any) => item.productVariantId === product.defaultVariantId);
      if (existing) {
        existing.quantity += 1;
      } else {
        list.push({
          productVariantId: product.defaultVariantId,
          shopId: shop.id,
          shopName: shop.name,
          branchId: product.defaultBranchId,
          branchName: product.defaultBranchName || "Main Branch",
          productName: lang === "en" ? product.nameEn : product.nameSo || product.nameEn,
          productImage: product.primaryImage,
          quantity: 1,
          unitPrice: product.minPrice,
          deliveryMethod: "Anzaloti-Delivery",
        });
      }
      localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
      window.dispatchEvent(new Event("anzaloti-cart-updated"));
      fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productVariantId: product.defaultVariantId,
          shopId: shop.id,
          branchId: product.defaultBranchId,
          quantity: 1,
        }),
      }).catch(() => {});
      setAddedId(product.id);
      window.setTimeout(() => setAddedId(null), 1600);
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F5F7] dark:bg-black">
        <AuthHeader />
        <div className="flex flex-1 items-center justify-center p-12">
          <LoaderCircle size={32} aria-hidden="true" className="animate-spin text-[#03045E] motion-reduce:animate-none" />
        </div>
        <AuthFooter />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F5F7] dark:bg-black">
        <AuthHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-12 text-center">
          <h1 className="text-2xl font-black text-[#171717] dark:text-white">
            {lang === "en" ? "Shop not found" : "Dukaanka lama helin"}
          </h1>
          <Link href="/shops" className="text-sm font-bold text-[#03045E] hover:underline dark:text-[#E1EAFF]">
            {lang === "en" ? "Back to shops" : "Ku noqo dukaamada"}
          </Link>
        </main>
        <AuthFooter />
      </div>
    );
  }

  const badges = shop.badges;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5F7] font-sans text-[#171717] dark:bg-black dark:text-white">
      <AuthHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-3xl border border-[#CCCBD0] bg-white shadow-sm dark:border-[#3D3D3D] dark:bg-[#242424]">
          <div className="media-frame relative h-44 w-full sm:h-56">
            <Image
              src={shop.imageUrl || "/shops/shop-bakaara.jpg"}
              alt={shop.name}
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority
            />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#03045E] text-lg font-black text-white">
                  {shop.name
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part: string) => part[0]?.toUpperCase())
                    .join("")}
                </div>
                <div>
                  <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-[#171717] dark:text-white sm:text-3xl">
                    <span>{shop.name}</span>
                    {badges?.isVerifiedMerchant && (
                      <BadgeCheck aria-hidden="true" className="h-5 w-5 text-[#34BF87]" />
                    )}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6B7280] dark:text-[#9A9FA5]">
                    <MapPin aria-hidden="true" className="h-4 w-4 text-[#03045E] dark:text-[#E1EAFF]" />
                    <span>{shop.location}</span>
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B7280] dark:text-[#9A9FA5]">
                    {shop.description}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#EFF4FF] px-3 py-1 text-xs font-bold text-[#03045E] dark:bg-[#03045E]/30 dark:text-[#E1EAFF]">
                {products.length} {lang === "en" ? "products" : "badeeco"}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-[#CCCBD0]/50 pt-5 text-xs font-bold dark:border-[#3D3D3D]">
              {badges?.isVerifiedMerchant && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#03045E]/20 bg-[#EFF4FF] px-3 py-1.5 text-[#03045E] dark:bg-[#03045E]/30 dark:text-[#E1EAFF]">
                  <TrustBadgeIcon badge="Verified Merchant" />
                  {lang === "en" ? "Verified Merchant" : "Ganacsade La Hubiyay"}
                </span>
              )}
            </div>

            {shop.branches?.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {shop.branches.map((branch: any) => (
                  <div
                    key={branch.id}
                    className="rounded-xl border border-[#CCCBD0]/60 bg-[#F4F5F7] p-3 text-xs dark:border-[#3D3D3D] dark:bg-[#242424]"
                  >
                    <span className="block font-bold text-[#171717] dark:text-white">{branch.name}</span>
                    <span className="mt-0.5 block text-[#6B7280] dark:text-[#9A9FA5]">{branch.address}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-black tracking-tight text-[#171717] dark:text-white">
              {lang === "en" ? "Order from this shop" : "Ka dalbo dukaankan"}
            </h2>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-[#CCCBD0] bg-white p-10 text-center dark:border-[#3D3D3D] dark:bg-[#242424]">
              <p className="font-bold">{lang === "en" ? "This shop has no products yet." : "Dukaankani weli badeeco ma lahan."}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col rounded-2xl border border-[#CCCBD0] bg-white p-3 dark:border-[#3D3D3D] dark:bg-[#242424]"
                >
                  <Link href={`/product/${product.slug || product.id}`} className="media-frame relative mb-3 aspect-square overflow-hidden rounded-xl">
                    <Image
                      src={product.primaryImage || "/products/digital-camera.jpg"}
                      alt={product.nameEn}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover object-center"
                    />
                  </Link>
                  <Link href={`/product/${product.slug || product.id}`}>
                    <h3 className="line-clamp-2 text-sm font-bold text-[#171717] dark:text-white">
                      {lang === "en" ? product.nameEn : product.nameSo || product.nameEn}
                    </h3>
                  </Link>
                  <p className="mt-2 text-base font-black text-[#03045E] dark:text-[#E1EAFF]">
                    ${product.minPrice ? product.minPrice.toFixed(2) : "0.00"}
                  </p>
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    disabled={!product.defaultVariantId || !product.defaultBranchId}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#03045E] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#020344] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingCart aria-hidden="true" className="h-4 w-4" />
                    <span>
                      {addedId === product.id
                        ? lang === "en"
                          ? "Added"
                          : "Waa lagu daray"
                        : lang === "en"
                          ? "Add to Cart"
                          : "Ku dar gaadhiga"}
                    </span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <AuthFooter />
    </div>
  );
}
