"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, Store, ArrowRight, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { UserRole } from "@/types";

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<UserRole>(UserRole.Customer);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shopName, setShopName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Register user
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          role,
          shopName: role === UserRole.ShopOwner ? shopName : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Diiwaangalintu ma guulaysan / Registration failed");
        setIsLoading(false);
        return;
      }

      setSuccess(true);

      // 2. Automatically trigger OTP sending and redirect to login
      await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      setTimeout(() => {
        router.push(`/login?registered=true&email=${encodeURIComponent(email)}`);
      }, 1500);
    } catch {
      setError("Cilad ayaa dhacday xilliga diiwaangalinta / Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
      <AuthHeader />

      <main className="flex-1 max-w-2xl mx-auto px-4 sm:px-6 py-12 w-full flex items-center justify-center">
        <div className="w-full bg-white rounded-3xl border border-[#E6E8EC] p-8 sm:p-12 shadow-sm">
          <div className="text-center">
            <h1 className="text-3xl font-black text-[#02061D] tracking-tight">
              Sameyso Akoon Cusub / Create an Account
            </h1>
            <p className="mt-2 text-sm text-[#6F767E]">
              Horay ma u leedahay akoon? / Already have an account?{" "}
              <Link href="/login" className="font-semibold text-[#3B59E4] hover:underline">
                Gal / Log in
              </Link>
            </p>
          </div>

          {/* Role Selection Tabs */}
          <div className="mt-8 grid grid-cols-2 p-1.5 bg-[#F4F5F7] rounded-2xl border border-[#E6E8EC]">
            <button
              type="button"
              onClick={() => setRole(UserRole.Customer)}
              className={`py-3 px-4 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${
                role === UserRole.Customer
                  ? "bg-white text-[#3B59E4] shadow-sm"
                  : "text-[#6F767E] hover:text-[#02061D]"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Macmiil / Shopper</span>
            </button>

            <button
              type="button"
              onClick={() => setRole(UserRole.ShopOwner)}
              className={`py-3 px-4 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${
                role === UserRole.ShopOwner
                  ? "bg-white text-[#3B59E4] shadow-sm"
                  : "text-[#6F767E] hover:text-[#02061D]"
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Ganacsade / Vendor</span>
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-[#FF4747] text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#34BF87] text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                Akoonka waa la abuuray! Waxaa laguu wareejinayaa koodhka OTP-ga... / Account created! Redirecting to OTP verification...
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#02061D] mb-2">
                Magaca Buuxa / Full Name *
              </label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#6F767E]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Axmed Cali"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#E6E8EC] bg-white text-[#02061D] placeholder-[#6F767E] focus:outline-none focus:ring-2 focus:ring-[#3B59E4] focus:border-transparent text-sm transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#02061D] mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#6F767E]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="axmed@email.com"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#E6E8EC] bg-white text-[#02061D] placeholder-[#6F767E] focus:outline-none focus:ring-2 focus:ring-[#3B59E4] focus:border-transparent text-sm transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#02061D] mb-2">
                Taleefanka / Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#6F767E]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+252 61 XXX XXXX"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#E6E8EC] bg-white text-[#02061D] placeholder-[#6F767E] focus:outline-none focus:ring-2 focus:ring-[#3B59E4] focus:border-transparent text-sm transition"
                />
              </div>
            </div>

            {role === UserRole.ShopOwner && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#02061D] mb-2">
                  Magaca Ganacsiga / Shop Name *
                </label>
                <div className="relative">
                  <Store className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#6F767E]" />
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Mogadishu Electronics Hub"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#E6E8EC] bg-white text-[#02061D] placeholder-[#6F767E] focus:outline-none focus:ring-2 focus:ring-[#3B59E4] focus:border-transparent text-sm transition"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full mt-4 py-4 px-6 rounded-xl bg-[#3B59E4] hover:bg-[#2F47B8] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Diiwaangelinayaa... / Creating account...</span>
                </>
              ) : (
                <>
                  <span>
                    {role === UserRole.ShopOwner
                      ? "Diiwaangeli Ganacsiga / Register Vendor Account"
                      : "Diiwaangeli Akoonka / Register Account"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
