import Link from "next/link";
import { ArrowRight, ShoppingBag, ShieldCheck, Zap } from "lucide-react";

export default function MarketplaceHomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Banner */}
      <header className="border-b border-[#E6E8EC] bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#3B59E4] flex items-center justify-center text-white font-bold text-xl shadow-md">
              A
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#02061D]">
              Anzaloti
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-[#02061D] hover:text-[#3B59E4] transition"
            >
              Sign In / Gal
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#3B59E4] hover:bg-[#2F47B8] rounded-xl transition shadow-sm"
            >
              Get Started / Isdiiwaangeli
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#3B59E4] text-xs font-semibold uppercase tracking-wider mb-6">
          <Zap className="w-3.5 h-3.5" /> Somalia's Premier Multi-Vendor Marketplace
        </div>
        <h1 className="text-4xl sm:text-6xl font-black text-[#02061D] tracking-tight max-w-4xl mx-auto leading-tight">
          Duni aad wax walba ka heli karto, <span className="text-[#3B59E4]">oo gacantaada ku jirta.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-[#6F767E] max-w-2xl mx-auto leading-relaxed">
          Connect with trusted local retailers across Somalia. Shop fashion, electronics, groceries, and enjoy rapid doorstep delivery with Anzaloti-Delivery.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="px-8 py-3.5 text-base font-bold text-white bg-[#3B59E4] hover:bg-[#2F47B8] rounded-xl transition shadow-lg flex items-center gap-2"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/vendor/register"
            className="px-8 py-3.5 text-base font-bold text-[#02061D] bg-white border border-[#E6E8EC] hover:bg-gray-50 rounded-xl transition shadow-sm"
          >
            Become a Seller / Ganacsade Noqo
          </Link>
        </div>

        {/* Feature Badges */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 bg-white border border-[#E6E8EC] rounded-2xl shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#3B59E4] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#02061D]">Verified Merchants & Safe Escrow</h3>
            <p className="mt-2 text-sm text-[#6F767E]">
              Every vendor is vetted with trade license verification. Secure manual payments with EVC Plus, ZAAD, & SAHAL.
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E6E8EC] rounded-2xl shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-[#FE974A] flex items-center justify-center mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#02061D]">Anzaloti-Delivery Speed</h3>
            <p className="mt-2 text-sm text-[#6F767E]">
              Dedicated courier fleet with real-time route dispatch and secure OTP delivery handover.
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E6E8EC] rounded-2xl shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-[#34BF87] flex items-center justify-center mb-4">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#02061D]">Multi-Branch Inventory</h3>
            <p className="mt-2 text-sm text-[#6F767E]">
              Merchants manage multiple locations and stock counts across Bakaara, Mogadishu, and regional hubs effortlessly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
