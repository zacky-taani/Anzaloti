"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw, AlertCircle, CheckCircle2, User, Store } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { UserRole } from "@/types";

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.Customer);
  const [shopName, setShopName] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (role === UserRole.ShopOwner) {
      router.push("/register/vendor");
      return;
    }

    if (!username || !email) {
      setError("Please fill in your username and email address.");
      return;
    }

    if (!agreeTerms) {
      setError("You must agree to the Terms & Policy to register.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Register user
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: username,
          email: email.trim(),
          role: UserRole.Customer,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Registration failed. Please check your information.");
        setIsLoading(false);
        return;
      }

      setSuccess(true);

      // 2. Automatically dispatch OTP to the registered email
      await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      // 3. Smooth transition to login
      setTimeout(() => {
        router.push(`/login?registered=true&email=${encodeURIComponent(email.trim())}`);
      }, 1500);
    } catch {
      setError("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#253D4E]">
      <AuthHeader />

      {/* MAIN REGISTER BODY (Exact Replica of register.jpg) */}
      <main className="flex-1 max-w-[1280px] mx-auto px-4 sm:px-8 py-12 md:py-16 w-full flex items-center justify-center">
        <div className="w-full max-w-[500px]">
          {/* Header titles matching register.jpg */}
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-[42px] font-black text-[#253D4E] tracking-tight leading-tight mb-2">
              Create an Account
            </h1>
            <p className="text-[14px] text-[#7E7E7E] font-medium">
              Already have an account?{" "}
              <Link href="/login" className="text-[#3BB77E] font-semibold hover:underline">
                Log in
              </Link>
            </p>
          </div>

          {/* Error & Success Messages */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-[#FF4747] text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#34BF87] text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                Account created successfully! Dispatching your login security code...
              </span>
            </div>
          )}

          {/* Form container */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Account Type Selector (Customer vs Vendor) */}
            <div className="grid grid-cols-2 p-1 bg-[#F4F6FA] rounded-[12px] border border-[#ECECEC] mb-5">
              <button
                type="button"
                onClick={() => setRole(UserRole.Customer)}
                className={`py-2.5 px-4 rounded-[10px] text-xs font-bold transition flex items-center justify-center gap-2 ${
                  role === UserRole.Customer
                    ? "bg-white text-[#253D4E] shadow-sm"
                    : "text-[#7E7E7E] hover:text-[#253D4E]"
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#3BB77E]" />
                <span>Customer</span>
              </button>
              <button
                type="button"
                onClick={() => setRole(UserRole.ShopOwner)}
                className={`py-2.5 px-4 rounded-[10px] text-xs font-bold transition flex items-center justify-center gap-2 ${
                  role === UserRole.ShopOwner
                    ? "bg-white text-[#253D4E] shadow-sm"
                    : "text-[#7E7E7E] hover:text-[#253D4E]"
                }`}
              >
                <Store className="w-3.5 h-3.5 text-[#3BB77E]" />
                <span>Vendor / Shop</span>
              </button>
            </div>

            {/* Username Input */}
            <div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="w-full h-[58px] border border-[#ECECEC] rounded-[10px] px-5 text-[15px] text-[#253D4E] placeholder-[#838383] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
              />
            </div>

            {/* Email Input */}
            <div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-[58px] border border-[#ECECEC] rounded-[10px] px-5 text-[15px] text-[#253D4E] placeholder-[#838383] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
              />
            </div>

            {/* Password Input */}
            <div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full h-[58px] border border-[#ECECEC] rounded-[10px] px-5 text-[15px] text-[#253D4E] placeholder-[#838383] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
              />
            </div>

            {/* Vendor Shop Name Input (Only if Vendor selected) */}
            {role === UserRole.ShopOwner && (
              <div>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Shop / Business Name"
                  className="w-full h-[58px] border border-[#ECECEC] rounded-[10px] px-5 text-[15px] text-[#253D4E] placeholder-[#838383] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
                />
              </div>
            )}

            {/* Terms and Policy Checkbox */}
            <div className="flex items-center gap-2 pt-1 pb-2">
              <input
                id="terms-checkbox"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 rounded text-[#3BB77E] accent-[#3BB77E] border-gray-300"
              />
              <label htmlFor="terms-checkbox" className="text-[13px] text-[#7E7E7E] cursor-pointer select-none">
                I agree to <Link href="/terms" className="text-[#3BB77E] hover:underline">terms & Policy</Link>.
              </label>
            </div>

            {/* Green Submit Button matching register.jpg */}
            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white w-full py-4 rounded-[10px] font-bold text-[16px] shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <span>Submit & Register</span>
              )}
            </button>
          </form>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
