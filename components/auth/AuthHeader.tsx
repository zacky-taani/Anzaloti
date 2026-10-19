import Link from "next/link";
import { Headphones, ShoppingCart, User as UserIcon } from "lucide-react";

export default function AuthHeader() {
  return (
    <header className="w-full bg-white border-b border-[#E6E8EC]">
      {/* Top micro-bar */}
      <div className="border-b border-[#F4F5F7] text-xs text-[#6F767E] py-2 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span>100% Secure delivery with Anzaloti-Delivery</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Caawin? / Need help? +252 61 000 0000</span>
            <span className="font-semibold text-[#02061D]">EN / SO</span>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#3B59E4] flex items-center justify-center text-white font-extrabold text-xl shadow-md">
            A
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tight text-[#02061D]">
              Anzaloti
            </span>
            <span className="text-[10px] text-[#6F767E] tracking-wider uppercase font-semibold">
              Marketplace & Delivery
            </span>
          </div>
        </Link>

        {/* Quick Actions */}
        <div className="flex items-center gap-6">
          <Link
            href="/login"
            className="flex items-center gap-2 text-sm font-semibold text-[#02061D] hover:text-[#3B59E4] transition"
          >
            <UserIcon className="w-4 h-4 text-[#3B59E4]" />
            <span>Akoon / Account</span>
          </Link>
          <div className="flex items-center gap-2 text-sm text-[#6F767E]">
            <Headphones className="w-4 h-4 text-[#FE974A]" />
            <span className="font-bold text-[#02061D]">24/7 Support</span>
          </div>
        </div>
      </div>
    </header>
  );
}
