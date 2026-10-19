import { ShieldCheck, Truck, RotateCcw, BadgePercent } from "lucide-react";

export default function AuthFooter() {
  return (
    <footer className="w-full bg-white border-t border-[#E6E8EC] mt-auto">
      {/* Value Proposition Badges */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F4F5F7]/60 border border-[#E6E8EC]">
            <div className="p-3 bg-blue-50 text-[#3B59E4] rounded-xl">
              <BadgePercent className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#02061D]">Best Prices & Offers</h4>
              <p className="text-xs text-[#6F767E]">Direct from Somali shops</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F4F5F7]/60 border border-[#E6E8EC]">
            <div className="p-3 bg-emerald-50 text-[#34BF87] rounded-xl">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#02061D]">Rapid Delivery</h4>
              <p className="text-xs text-[#6F767E]">Trackable doorstep dispatch</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F4F5F7]/60 border border-[#E6E8EC]">
            <div className="p-3 bg-amber-50 text-[#FE974A] rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#02061D]">Safe Mobile Escrow</h4>
              <p className="text-xs text-[#6F767E]">EVC Plus, ZAAD & SAHAL</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F4F5F7]/60 border border-[#E6E8EC]">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#02061D]">48-Hour Guarantee</h4>
              <p className="text-xs text-[#6F767E]">Protected customer dispute</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E6E8EC] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6F767E] gap-4">
          <p>&copy; {new Date().getFullYear()} Anzaloti Marketplace. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Dunida oo dhan, gacantaada ku jirta.</span>
            <span>Mogadishu, Somalia</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
