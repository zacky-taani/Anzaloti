"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  Store,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ShoppingBag,
  LoaderCircle,
} from "lucide-react";
import { TrustBadgeIcon } from "@/components/ui/TrustBadgeIcon";

export default function ShopStorefrontPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);

  const fetchShopData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace/shops/${slug}`);
      const data = await res.json();
      if (data.success && data.shop) {
        setShop(data.shop);
        setProducts(data.products || []);
      } else {
        setupDemoShop();
      }
    } catch {
      setupDemoShop();
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) fetchShopData();
  }, [slug, fetchShopData]);

  function setupDemoShop() {
    setShop({
      id: "shop_demo_1",
      name: "Bakaara Fresh Supermarket",
      slug: "bakaara-fresh-supermarket",
      description: "Leading fresh produce & grocery retailer in Bakaara Market Mogadishu. Serving high quality daily groceries and fresh food across Somalia.",
      plan: "Premium",
      badges: {
        isVerifiedMerchant: true,
        isOfficialStore: true,
        isAnzalotiExpress: true,
        isTopRatedSeller: true,
      },
      branches: [
        { id: "b1", name: "Main Hub", address: "Bakaara Market Center, Mogadishu", branchCode: "BAK-BR01", gpsLat: 2.0469, gpsLng: 45.3182 },
        { id: "b2", name: "Hodan Branch", address: "Taleex Road, Hodan, Mogadishu", branchCode: "BAK-BR02", gpsLat: 2.0512, gpsLng: 45.325 },
      ],
    });

    setProducts([
      {
        id: "prod_1",
        nameEn: "Fresh Somali Bananas (1kg)",
        nameSo: "Muus Cusub Oo Soomaali Ah (1kg)",
        minPrice: 2.5,
        primaryImage: "/categories/cat-4.png",
        slug: "fresh-somali-bananas",
      },
      {
        id: "prod_2",
        nameEn: "Somali Camel Milk (1L Pure)",
        nameSo: "Caano Geel Oo Saafi Ah (1L)",
        minPrice: 4.0,
        primaryImage: "/categories/cat-1.png",
        slug: "somali-camel-milk",
      },
    ]);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
        <AuthHeader />
        <div className="flex-1 flex items-center justify-center p-12">
          <LoaderCircle size={32} aria-hidden="true" className="animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
        </div>
        <AuthFooter />
      </div>
    );
  }

  if (!shop) return null;

  const badges = shop.badges;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Shop Storefront Header Banner */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-10 shadow-sm relative overflow-hidden">
          {/* Brand banner background */}
          <div className="absolute top-0 left-0 right-0 h-28 bg-[#03045E]" />

          <div className="relative pt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              <div className="w-24 h-24 rounded-2xl bg-white border-4 border-white shadow-md flex items-center justify-center text-[#03045E] font-black text-2xl shrink-0">
                <Store aria-hidden="true" className="w-[32px] h-[32px]" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight">
                    {shop.name}
                  </h1>
                  <span className="bg-[#EFF4FF] text-[#03045E] text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {shop.plan} {lang === "en" ? "Partner" : "Bahwadaag"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#6B7280] max-w-2xl leading-relaxed">
                  {shop.description}
                </p>
              </div>
            </div>

            {/* Language Switch */}
            <div className="flex items-center gap-1 bg-[#F4F5F7] px-2.5 py-1 rounded-full border border-[#CCCBD0] font-semibold text-xs self-start sm:self-auto">
              <button
                onClick={() => setLang("en")}
                className={`px-2 py-0.5 rounded-full transition ${
                  lang === "en" ? "bg-[#03045E] text-white" : "text-[#171717]"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("so")}
                className={`px-2 py-0.5 rounded-full transition ${
                  lang === "so" ? "bg-[#03045E] text-white" : "text-[#171717]"
                }`}
              >
                SO
              </button>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-[#CCCBD0]/40 text-xs font-bold">
            {badges?.isVerifiedMerchant && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFF4FF] text-[#03045E] border border-[#03045E]/20">
                <TrustBadgeIcon badge="Verified Merchant" />
                {lang === "en" ? "Verified Merchant (KYC Approved)" : "Ganacsade La Xaqiijiyay (KYC)"}
              </span>
            )}
            {badges?.isOfficialStore && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF8EB] text-[#FE974A] border border-[#FE974A]/20">
                <TrustBadgeIcon badge="Official Store" />
                {lang === "en" ? "Official Store Flagship" : "Dukaan Rasmi ah oo Weyn"}
              </span>
            )}
            {badges?.isAnzalotiExpress && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF3EB] text-[#FE974A] border border-[#FE974A]/20">
                <TrustBadgeIcon badge="Anzaloti Express" />
                {lang === "en" ? "Anzaloti Express (Same-Day)" : "Anzaloti Degdeg ah (Maalinta Gudaheeda)"}
              </span>
            )}
            {badges?.isTopRatedSeller && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFFEC] text-[#34BF87] border border-[#34BF87]/20">
                <TrustBadgeIcon badge="Top Rated Seller" />
                {lang === "en" ? "Top Rated Seller (99% Positive)" : "Ganacsadaha Loogu Jecelyahay (99% Qiimayn)"}
              </span>
            )}
          </div>

          {/* Active Branches Grid */}
          {shop.branches?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-[#CCCBD0]/40">
              <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-3">
                {lang === "en" ? "Fulfillment Branches & Pickup Locations" : "Laamaha & Meelaha Laga Qaato"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {shop.branches.map((b: any) => (
                  <div
                    key={b.id}
                    className="p-3 bg-[#F4F5F7] rounded-xl border border-[#CCCBD0]/50 text-xs flex items-start gap-2.5"
                  >
                    <MapPin aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#171717] block">{b.name}</span>
                      <span className="text-[#6B7280] block text-[11px]">{b.address}</span>
                      {b.gpsLat && b.gpsLng && (
                        <span className="text-[10px] text-[#03045E] font-mono mt-0.5 block">
                          GPS: {b.gpsLat.toFixed(4)}, {b.gpsLng.toFixed(4)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Shop Products Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-[#171717] tracking-tight">
              {lang === "en" ? "Products from this Shop" : "Badeecooyinka Dukaankan"}
            </h2>
            <span className="text-xs text-[#6B7280] font-bold">
              {products.length} {lang === "en" ? "products listed" : "badeeco"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.slug || p.id}`}
                className="group bg-white rounded-2xl border border-[#CCCBD0]/70 p-4 hover:shadow-lg hover:border-[#03045E]/50 transition-all transform hover:-translate-y-1 flex flex-col justify-between"
              >
                <div className="w-full aspect-square bg-[#EFF4FF] rounded-xl mb-3 flex items-center justify-center overflow-hidden p-4">
                  <Image
                    src={p.primaryImage || "/placeholder-product.png"}
                    alt={p.nameEn}
                    width={400}
                    height={400}
                    className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#171717] group-hover:text-[#03045E] transition line-clamp-2 leading-snug">
                    {lang === "en" ? p.nameEn : p.nameSo || p.nameEn}
                  </h3>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-base font-black text-[#03045E]">
                      ${p.minPrice ? p.minPrice.toFixed(2) : "0.00"}
                    </span>
                    <span className="text-[11px] font-bold text-[#6B7280]">
                      {lang === "en" ? "View" : "Fiiri"}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
