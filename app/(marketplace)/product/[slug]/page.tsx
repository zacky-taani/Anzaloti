"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  LoaderCircle,
} from "lucide-react";
import { TrustBadgeIcon } from "@/components/ui/TrustBadgeIcon";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedBranch, setSelectedBranch] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedMessage, setAddedMessage] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);

  const setupDemoProduct = useCallback(() => {
    const categoryProducts: Record<string, { nameEn: string; nameSo: string; image: string; price: number; shop: string }> = {
      "wireless-headphones": { nameEn: "Wireless Headphones", nameSo: "Sameecado Wireless ah", image: "/categories/electronics.png", price: 29.99, shop: "Anzaloti Electronics" },
      "digital-camera": { nameEn: "Digital Camera", nameSo: "Kaamiro Dijitaal ah", image: "/categories/electronics.png", price: 149.99, shop: "Anzaloti Electronics" },
      "usb-c-fast-charger": { nameEn: "USB-C Fast Charger", nameSo: "Charger USB-C Degdeg ah", image: "/categories/electronics.png", price: 14.99, shop: "Anzaloti Electronics" },
    };
    const item = categoryProducts[slug];
    const demo = {
      id: `prod_demo_${slug}`,
      nameEn: item?.nameEn || "Fresh Somali Bananas (Banaadir Region)",
      nameSo: item?.nameSo || "Muus Cusub Oo Soomaali Ah (Gobolka Banaadir)",
      descriptionEn: item ? `Quality ${item.nameEn.toLowerCase()} available from a verified Somali merchant.` : "Premium quality, naturally ripened sweet bananas sourced directly from the fertile riverbanks of the Shabelle valley.",
      descriptionSo: item ? `${item.nameSo} tayo leh oo laga heli karo ganacsade Soomaali ah oo la xaqiijiyay.` : "Muus macaan oo heer sare ah oo laga keenay beeraha webiga Shabeelle.",
      category: item ? { nameEn: "Electronics", nameSo: "Elektaroonig", slug: "electronics-mobile" } : { nameEn: "Fresh Fruits", nameSo: "Khudaar Cusub", slug: "fruits" },
      variants: [
        { id: "var_1", sku: item ? "ELEC-DEMO-0001" : "BAK-FRU-0001-01", price: item?.price || 2.5, compareAtPrice: item ? undefined : 3.0, attributes: { Weight: "1 unit" } },
        { id: "var_2", sku: item ? "ELEC-DEMO-0002" : "BAK-FRU-0001-02", price: item ? item.price + 10 : 4.5, compareAtPrice: item ? undefined : 5.5, attributes: { Weight: item ? "2 units" : "2 kg Box" } },
      ],
      images: [{ fileUrl: item?.image || "/products/trending/bananas.jpg", isPrimary: true }],
      shop: {
        id: "shop_demo_1",
        name: item?.shop || "Bakaara Fresh Supermarket",
        slug: "bakaara-fresh",
        badges: { isVerifiedMerchant: true, isOfficialStore: true, isAnzalotiExpress: true, isTopRatedSeller: true },
        branches: [
          { id: "br_1", name: "Bakaara Main Branch", address: "Bakaara Market Center, Mogadishu" },
          { id: "br_2", name: "Hodan Taleex Branch", address: "Taleex Road, Hodan, Mogadishu" },
        ],
      },
    };
    setProduct(demo);
    setSelectedVariant(demo.variants[0]);
    setSelectedBranch(demo.shop.branches[0]);
  }, [slug]);

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace/products/${slug}`);
      const data = await res.json();
      if (data.success && data.product) {
        setProduct(data.product);
        if (data.product.variants && data.product.variants.length > 0) {
          setSelectedVariant(data.product.variants[0]);
        }
        if (data.product.shop?.branches && data.product.shop.branches.length > 0) {
          setSelectedBranch(data.product.shop.branches[0]);
        }
      } else {
        // Fallback demo product
        setupDemoProduct();
      }
    } catch {
      setupDemoProduct();
  } finally {
    setLoading(false);
  }
  }, [slug, setupDemoProduct]);

  useEffect(() => {
  if (slug) fetchProduct();
  }, [slug, fetchProduct]);

  async function handleAddToCart(goToCheckout = false) {
    if (!product || !selectedVariant || !selectedBranch) return;

    setAddingToCart(true);
    try {
      const cartItem = {
        productVariantId: selectedVariant.id,
        shopId: product.shop.id,
        shopName: product.shop.name,
        branchId: selectedBranch.id,
        branchName: selectedBranch.name,
        productName: lang === "en" ? product.nameEn : product.nameSo,
        productImage: product.images[0]?.fileUrl,
        sku: selectedVariant.sku,
        quantity,
        unitPrice: selectedVariant.price,
        deliveryMethod: "Anzaloti-Delivery",
      };

      // Persist to local cart store
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("anzaloti_checkout_items");
        let list = stored ? JSON.parse(stored) : [];
        const existingIdx = list.findIndex(
          (i: any) => i.productVariantId === cartItem.productVariantId
        );
        if (existingIdx >= 0) {
          list[existingIdx].quantity += quantity;
        } else {
          list.push(cartItem);
        }
        localStorage.setItem("anzaloti_checkout_items", JSON.stringify(list));
      }

      // Also call server cart API
      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productVariantId: selectedVariant.id,
            shopId: product.shop.id,
            branchId: selectedBranch.id,
            quantity,
          }),
        });
      } catch {}

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("anzaloti-cart-updated"));
      }

      if (goToCheckout) {
        router.push("/checkout");
      } else {
        setAddedMessage(
          lang === "en" ? "Added to cart successfully!" : "Alaabta waxaa lagu daray gaadhiga!"
        );
        setTimeout(() => setAddedMessage(""), 3000);
      }
    } finally {
      setAddingToCart(false);
    }
  }

  useEffect(() => {
    if (product?.id && typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("anzaloti_wishlist");
        if (stored) {
          const list = JSON.parse(stored);
          setIsWishlisted(list.some((item: any) => item.id === product.id));
        }
      } catch {}
    }
  }, [product?.id]);

  function handleToggleWishlist() {
    if (!product) return;
    try {
      const stored = localStorage.getItem("anzaloti_wishlist");
      let list = stored ? JSON.parse(stored) : [];
      const exists = list.some((item: any) => item.id === product.id);
      if (exists) {
        list = list.filter((item: any) => item.id !== product.id);
        setIsWishlisted(false);
      } else {
        list.push({
          id: product.id,
          slug: product.slug || slug,
          nameEn: product.nameEn,
          nameSo: product.nameSo,
          price: selectedVariant?.price || 0,
          image: product.images?.[0]?.fileUrl || "/products/trending/camel-milk.jpg",
          shopName: product.shop?.name || "Anzaloti Merchant",
        });
        setIsWishlisted(true);
      }
      localStorage.setItem("anzaloti_wishlist", JSON.stringify(list));
      window.dispatchEvent(new Event("anzaloti-wishlist-updated"));
    } catch {}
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

  if (!product) return null;

  const primaryImage =
    product.images?.find((img: any) => img.isPrimary)?.fileUrl ||
    product.images?.[0]?.fileUrl ||
    "/placeholder-product.png";

  const badges = product.shop?.badges;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#171717] font-sans">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Breadcrumb & Language Switch */}
        <div className="flex items-center justify-between pb-6 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-[#03045E] transition">
              {lang === "en" ? "Marketplace" : "Suuqa"}
            </Link>
            <span>/</span>
            <Link
              href={`/shop/${product.shop?.slug}`}
              className="hover:text-[#03045E] transition font-bold"
            >
              {product.shop?.name}
            </Link>
            <span>/</span>
            <span className="text-[#171717] font-medium truncate max-w-[200px]">
              {lang === "en" ? product.nameEn : product.nameSo}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-[#CCCBD0] font-semibold">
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

        {/* Product Card Container */}
        <div className="bg-white rounded-3xl border border-[#CCCBD0]/70 p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Product Images */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full aspect-square bg-[#EFF4FF] rounded-2xl border border-[#CCCBD0]/40 flex items-center justify-center p-8 overflow-hidden relative">
              <Image
                src={primaryImage}
                alt={product.nameEn}
                fill
                className="w-full h-full object-contain hover:scale-105 transition duration-300"
              />
              {selectedVariant?.compareAtPrice && (
                <div className="absolute top-4 left-4 bg-[#FF4747] text-white text-xs font-black px-3 py-1 rounded-full shadow-sm">
                  SAVE{" "}
                  {Math.round(
                    ((selectedVariant.compareAtPrice - selectedVariant.price) /
                      selectedVariant.compareAtPrice) *
                      100
                  )}
                  %
                </div>
              )}
            </div>
          </div>

          {/* Right: Product Info, Variants & Add to Cart */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              {/* Category & SKU */}
              <div className="flex items-center gap-3 text-xs text-[#6B7280] mb-2 font-mono">
                <span className="bg-[#EFF4FF] text-[#03045E] font-bold px-2.5 py-1 rounded-md">
                  {lang === "en" ? product.category?.nameEn : product.category?.nameSo}
                </span>
                <span>SKU: {selectedVariant?.sku}</span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-black text-[#171717] tracking-tight mb-3">
                {lang === "en" ? product.nameEn : product.nameSo}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-black text-[#03045E]">
                  ${selectedVariant?.price.toFixed(2)}
                </span>
                {selectedVariant?.compareAtPrice && (
                  <span className="text-lg line-through text-[#6B7280] font-medium">
                    ${selectedVariant.compareAtPrice.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-[#6B7280] leading-relaxed mb-6">
                {lang === "en" ? product.descriptionEn : product.descriptionSo}
              </p>

              {/* Variant Selector */}
              {product.variants?.length > 1 && (
                <div className="mb-6">
                  <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-2">
                    {lang === "en" ? "Select Variant / Size:" : "Dooro Nooca / Cabbirka:"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v: any) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                          selectedVariant?.id === v.id
                            ? "bg-[#03045E] text-white border-[#03045E] shadow-sm"
                            : "bg-white text-[#171717] border-[#CCCBD0] hover:border-gray-400"
                        }`}
                      >
                        {v.attributes?.Weight || v.attributes?.Size || v.sku} — ${v.price.toFixed(2)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Branch Selector */}
              {product.shop?.branches?.length > 0 && (
                <div className="mb-6">
                  <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <MapPin aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                    {lang === "en" ? "Fulfill From Branch:" : "Laanta Laga Soo Dirayo:"}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.shop.branches.map((b: any) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBranch(b)}
                        className={`p-3 rounded-xl text-left border text-xs transition ${
                          selectedBranch?.id === b.id
                            ? "bg-[#EFF4FF] border-[#03045E] text-[#03045E] font-bold"
                            : "bg-white border-[#CCCBD0]/60 text-[#171717] hover:border-gray-400"
                        }`}
                      >
                        <span className="block font-bold">{b.name}</span>
                        <span className="text-[11px] text-[#6B7280] truncate block">{b.address}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector & Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-[#CCCBD0]/40">
                <div className="flex items-center border border-[#CCCBD0] rounded-xl overflow-hidden bg-white shrink-0">
                  <button aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 hover:bg-gray-100 text-[#171717] transition"
                  >
                    <Minus aria-hidden="true" className="w-[16px] h-[16px]" />
                  </button>
                  <span className="px-5 font-bold text-sm text-[#171717]">{quantity}</span>
                  <button aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-3 hover:bg-gray-100 text-[#171717] transition"
                  >
                    <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToCart(false)}
                  disabled={addingToCart}
                  className="w-full sm:flex-1 py-3.5 bg-white border-2 border-[#03045E] text-[#03045E] hover:bg-[#EFF4FF] font-bold rounded-xl transition flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingCart aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>{lang === "en" ? "Add to Cart" : "Ku Dar Gaadhiga"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  disabled={addingToCart}
                  className="w-full sm:flex-1 py-3.5 bg-[#03045E] hover:bg-[#020344] text-white font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-[#03045E]/20 text-sm"
                >
                  <span>{lang === "en" ? "Buy Now" : "Iibso Hadda"}</span>
                  <ArrowRight aria-hidden="true" className="w-[16px] h-[16px]" />
                </button>

                {/* Wishlist Button */}
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label="Toggle Wishlist"
                  className={`p-3.5 rounded-xl border transition flex items-center justify-center ${
                    isWishlisted
                      ? "bg-rose-50 border-rose-200 text-rose-500"
                      : "bg-white border-[#CCCBD0] text-[#6B7280] hover:text-rose-500 hover:border-rose-200"
                  }`}
                >
                  <Heart aria-hidden="true" className={`w-[20px] h-[20px] ${isWishlisted ? "fill-rose-500" : ""}`} />
                </button>
              </div>

              {addedMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#34BF87] text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                  <span>{addedMessage}</span>
                  <Link href="/cart" className="ml-auto underline text-[#03045E]">
                    {lang === "en" ? "View Cart" : "Eeg Gaadhiga"}
                  </Link>
                </div>
              )}
            </div>

            {/* Shop Seller Box & Trust Badges */}
            <div className="bg-[#F4F5F7] rounded-2xl p-5 border border-[#CCCBD0]/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#CCCBD0]/60 flex items-center justify-center text-[#03045E] font-black text-sm">
                    <Store aria-hidden="true" className="w-[20px] h-[20px]" />
                  </div>
                  <div>
                    <Link
                      href={`/shop/${product.shop?.slug}`}
                      className="font-bold text-sm text-[#171717] hover:text-[#03045E] transition flex items-center gap-1.5"
                    >
                      <span>{product.shop?.name}</span>
                    </Link>
                    <span className="text-xs text-[#6B7280]">
                      {lang === "en" ? "Verified Vendor" : "Ganacsade La Xaqiijiyay"}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/shop/${product.shop?.slug}`}
                  className="text-xs font-bold text-[#03045E] hover:underline"
                >
                  {lang === "en" ? "Visit Store" : "Booqo Dukaanka"} <ArrowRight size={16} aria-hidden="true" className="inline-block align-text-bottom" />
                </Link>
              </div>

              {/* Trust Badges Bar */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#CCCBD0]/30 text-[11px] font-semibold">
                {badges?.isVerifiedMerchant && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFF4FF] text-[#03045E] border border-[#03045E]/20">
                    <TrustBadgeIcon badge="Verified Merchant" />
                    {lang === "en" ? "Verified Merchant" : "Ganacsade La Xaqiijiyay"}
                  </span>
                )}
                {badges?.isOfficialStore && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF8EB] text-[#FE974A] border border-[#FE974A]/20">
                    <TrustBadgeIcon badge="Official Store" />
                    {lang === "en" ? "Official Store" : "Dukaan Rasmi ah"}
                  </span>
                )}
                {badges?.isAnzalotiExpress && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF3EB] text-[#FE974A] border border-[#FE974A]/20">
                    <TrustBadgeIcon badge="Anzaloti Express" />
                    {lang === "en" ? "Anzaloti Express" : "Gaarsiin Degdeg ah"}
                  </span>
                )}
                {badges?.isTopRatedSeller && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFFEC] text-[#34BF87] border border-[#34BF87]/20">
                    <TrustBadgeIcon badge="Top Rated Seller" />
                    {lang === "en" ? "Top Rated Seller" : "Ganacsade Heersare ah"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
