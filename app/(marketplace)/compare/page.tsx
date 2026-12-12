"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Scale,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
} from "lucide-react";

interface CompareProduct {
  id: string;
  nameEn: string;
  nameSo: string;
  slug: string;
  price: number;
  image: string;
  shopName: string;
  category: string;
  deliveryMethod: string;
  stockStatus: string;
}

const DEMO_COMPARE: CompareProduct[] = [
  {
    id: "p1",
    nameEn: "Fresh Somali Bananas (1kg)",
    nameSo: "Muus Cusub Oo Soomaali Ah (1kg)",
    slug: "fresh-somali-bananas",
    price: 2.5,
    image: "/products/trending/bananas.jpg",
    shopName: "Bakaara Fresh Supermarket",
    category: "Fresh Fruits",
    deliveryMethod: "Anzaloti-Delivery ($1.50) & Pickup",
    stockStatus: "In Stock (120 units)",
  },
  {
    id: "p2",
    nameEn: "Somali Camel Milk (1L Pure)",
    nameSo: "Caano Geel Oo Saafi Ah (1L)",
    slug: "somali-camel-milk",
    price: 4.0,
    image: "/products/trending/camel-milk.jpg",
    shopName: "Dalsan Organic Farm",
    category: "Camel Milk & Dairy",
    deliveryMethod: "Cold-chain Anzaloti-Delivery",
    stockStatus: "In Stock (85 units)",
  },
  {
    id: "p3",
    nameEn: "Organic Sweet Papaya",
    nameSo: "Babaay Macaan Oo Dabiici Ah",
    slug: "organic-sweet-papaya",
    price: 3.2,
    image: "/products/trending/papaya.jpg",
    shopName: "Bakaara Fresh Supermarket",
    category: "Fresh Fruits",
    deliveryMethod: "Anzaloti-Delivery ($1.50)",
    stockStatus: "In Stock (40 units)",
  },
];

export default function ComparePage() {
  const lang = useLanguageStore((state) => state.lang);
  const [products, setProducts] = useState<CompareProduct[]>(DEMO_COMPARE);

  useEffect(() => {
    try {
      const storedCompare = localStorage.getItem("anzaloti_compare");
      if (storedCompare) {
        const parsed = JSON.parse(storedCompare);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
          return;
        }
      }
    } catch {}

    // Dynamic database products fallback
    fetch("/api/marketplace/products?limit=3")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const mapped = data.products.map((p: any) => ({
            id: p.id,
            nameEn: p.nameEn,
            nameSo: p.nameSo || p.nameEn,
            slug: p.slug,
            price: p.minPrice || p.variants?.[0]?.price || 2.5,
            image: p.primaryImage || p.images?.[0]?.fileUrl || "/products/trending/camel-milk.jpg",
            shopName: p.shop?.name || "Bakaara Fresh Supermarket",
            category: p.category?.nameEn || "Fresh Produce",
            deliveryMethod: "Anzaloti-Delivery ($1.50) & Pickup",
            stockStatus: "In Stock",
          }));
          setProducts(mapped);
        }
      })
      .catch(() => {});
  }, []);

  function removeProduct(id: string) {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    try {
      localStorage.setItem("anzaloti_compare", JSON.stringify(updated));
    } catch {}
  }

  function addToCart(p: CompareProduct) {
    try {
      const stored = localStorage.getItem("anzaloti_checkout_items");
      let list = stored ? JSON.parse(stored) : [];
      const existing = list.find((i: any) => i.productVariantId === p.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        list.push({
          productVariantId: p.id,
          shopId: "shop_general",
          shopName: p.shopName,
          branchId: "branch_main",
          branchName: "Main Branch",
          productName: lang === "en" ? p.nameEn : p.nameSo,
          productImage: p.image,
          sku: `SKU-${p.id.toUpperCase()}`,
          quantity: 1,
          unitPrice: p.price,
          deliveryMethod: "Anzaloti-Delivery",
        });
      }
      localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
      window.dispatchEvent(new Event("anzaloti-cart-updated"));
    } catch {}
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        <div>
          <h1 className="text-3xl font-black text-[#171717] tracking-tight flex items-center gap-3">
            <Scale aria-hidden="true" className="w-[32px] h-[32px] text-[var(--icon-primary)]" />
            <span>{lang === "en" ? "Compare Products" : "Barbardhig Badeecadaha"}</span>
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            {lang === "en"
              ? "Compare prices, fulfillment methods, and seller credibility side-by-side"
              : "Isk barbar dhig qiimaha, nooca gaarsiinta, iyo dukaamada"}
          </p>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 p-12 text-center max-w-md mx-auto space-y-4">
            <h2 className="text-xl font-bold text-[#171717]">
              {lang === "en" ? "No items to compare" : "Wax la barbardhigo ma jiraan"}
            </h2>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#03045E] text-white font-bold rounded-xl text-sm"
            >
              <span>{lang === "en" ? "Browse Marketplace" : "Sahmi Dukaanka"}</span>
              <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#CCCBD0]/60 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody>
                  {/* Image & Title Row */}
                  <tr className="border-b border-[#CCCBD0]/40">
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] w-48 text-xs uppercase tracking-wider">
                      {lang === "en" ? "Product" : "Badeecada"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5 min-w-[240px] align-top">
                        <div className="relative">
                          <button aria-label="Remove from comparison"
                            onClick={() => removeProduct(p.id)}
                            className="absolute top-0 right-0 p-1 text-[#6B7280] hover:text-rose-600 rounded-full"
                          >
                            <Trash2 aria-hidden="true" className="w-[16px] h-[16px]" />
                          </button>
                          <div className="h-32 bg-[#F9FAF8] rounded-xl p-3 flex items-center justify-center mb-3">
                            <Image src={p.image} alt={p.nameEn} width={240} height={128} className="max-h-full w-auto object-contain" />
                          </div>
                          <Link
                            href={`/product/${p.slug}`}
                            className="font-bold text-sm text-[#171717] hover:text-[#03045E] block"
                          >
                            {lang === "en" ? p.nameEn : p.nameSo}
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Price Row */}
                  <tr className="border-b border-[#CCCBD0]/40">
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] text-xs uppercase tracking-wider">
                      {lang === "en" ? "Price" : "Qiimaha"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5 font-black text-xl text-[#03045E]">
                        ${p.price.toFixed(2)}
                      </td>
                    ))}
                  </tr>

                  {/* Vendor Shop Row */}
                  <tr className="border-b border-[#CCCBD0]/40">
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] text-xs uppercase tracking-wider">
                      {lang === "en" ? "Vendor Shop" : "Dukaanka"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5 font-semibold text-xs text-[#171717]">
                        <div className="flex items-center gap-1.5">
                          <Store aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                          <span>{p.shopName}</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Category Row */}
                  <tr className="border-b border-[#CCCBD0]/40">
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] text-xs uppercase tracking-wider">
                      {lang === "en" ? "Category" : "Qaybta"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5 text-xs text-[#6B7280] font-medium">
                        {p.category}
                      </td>
                    ))}
                  </tr>

                  {/* Delivery Method Row */}
                  <tr className="border-b border-[#CCCBD0]/40">
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] text-xs uppercase tracking-wider">
                      {lang === "en" ? "Logistics" : "Gaarsiinta"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5 text-xs text-[#171717] font-medium">
                        <div className="flex items-center gap-1.5">
                          <Truck aria-hidden="true" className="w-[16px] h-[16px] text-[#34BF87]" />
                          <span>{p.deliveryMethod}</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Stock Status Row */}
                  <tr className="border-b border-[#CCCBD0]/40">
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] text-xs uppercase tracking-wider">
                      {lang === "en" ? "Availability" : "Helitaanka"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5 text-xs font-bold text-emerald-600">
                        {p.stockStatus}
                      </td>
                    ))}
                  </tr>

                  {/* Action Row */}
                  <tr>
                    <th className="p-5 bg-[#F9FAF8] font-bold text-[#6B7280] text-xs uppercase tracking-wider">
                      {lang === "en" ? "Action" : "Tallaabo"}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="p-5">
                        <button
                          onClick={() => addToCart(p)}
                          className="w-full py-2.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
                        >
                          <ShoppingCart aria-hidden="true" className="w-[16px] h-[16px]" />
                          <span>{lang === "en" ? "Add to Cart" : "Ku dar Gaadhiga"}</span>
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <AuthFooter />
    </div>
  );
}
