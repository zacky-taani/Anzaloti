"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Store,
  User,
} from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { UserRole } from "@/types";
import { useLanguageStore } from "@/lib/i18n";

export default function RegisterPage() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);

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

    if (!username.trim() || !email.trim()) {
      setError(
        lang === "en"
          ? "Please fill in your username and email address."
          : "Fadlan buuxi magacaaga iyo cinwaankaaga iimaylka."
      );
      return;
    }

    if (!password.trim()) {
      setError(
        lang === "en"
          ? "Please enter a password for your account."
          : "Fadlan geli furahaaga sirta ah (password)."
      );
      return;
    }

    if (role === UserRole.ShopOwner && !shopName.trim()) {
      setError(
        lang === "en"
          ? "Please provide your Shop or Business Name."
          : "Fadlan geli magaca dukaankaaga ama ganacsigaaga."
      );
      return;
    }

    if (!agreeTerms) {
      setError(
        lang === "en"
          ? "You must agree to the Terms & Policy to register."
          : "Waa inaad aqbashaa Shuruudaha & Shuruucda si aad isu diiwaangeliso."
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Register user with all information saved in MongoDB
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: username.trim(),
          email: email.trim(),
          password: password.trim(),
          role,
          shopName: role === UserRole.ShopOwner ? shopName.trim() : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(
          data.error ||
            (lang === "en"
              ? "Registration failed. Please check your information."
              : "Diiwaangelintu way fashilantay. Fadlan hubi xogtaada.")
        );
        setIsLoading(false);
        return;
      }

      setSuccess(true);

      // 2. Also dispatch OTP in background for instant verification option
      const otpRes = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const otpData = await otpRes.json().catch(() => ({}));

      // 3. Immediate transition to login with email prefilled
      const devOtpParam = otpData.devOtp ? `&devOtp=${otpData.devOtp}` : "";
      router.push(`/login?registered=true&email=${encodeURIComponent(email.trim())}${devOtpParam}`);
    } catch {
      setError(
        lang === "en"
          ? "Network error. Please try again."
          : "Khalad xagga xiriirka ah. Fadlan mar kale isku day."
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#171717] font-sans text-[#253D4E] dark:text-white transition-colors duration-200">
      <AuthHeader />

      {/* MAIN REGISTER BODY (Exact Replica of register.jpg) */}
      <main className="flex-1 max-w-[1280px] mx-auto px-4 sm:px-8 py-12 md:py-16 w-full flex items-center justify-center">
        <div className="w-full max-w-[500px]">
          {/* Header titles matching register.jpg */}
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-[42px] font-black text-[#253D4E] dark:text-white tracking-tight leading-tight mb-2">
              {lang === "en" ? "Create an Account" : "Sameyso Koonto"}
            </h1>
            <p className="text-[14px] text-[#7E7E7E] dark:text-[#9A9FA5] font-medium">
              {lang === "en" ? "Already have an account?" : "Horay ma u lahayd koonto?"}{" "}
              <Link href="/login" className="text-[#03045E] dark:text-[#7090FF] font-semibold hover:underline">
                {lang === "en" ? "Log in" : "Gal halkan"}
              </Link>
            </p>
          </div>

          {/* Error & Success Messages */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-[#FF4747] text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[#34BF87] text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                {lang === "en"
                  ? "Account created successfully! Dispatching your login security code..."
                  : "Koontada si guul leh ayaa loo sameeyay! Waxaa laguu soo dirayaa lambarka sirta ah ee gelitaanka..."}
              </span>
            </div>
          )}

          {/* Form container */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Account Type Selector (Customer vs Vendor) */}
            <div className="grid grid-cols-2 p-1 bg-[#F4F6FA] dark:bg-[#1E1E1E] rounded-[12px] border border-[#ECECEC] dark:border-[#3D3D3D] mb-5">
              <button
                type="button"
                onClick={() => setRole(UserRole.Customer)}
                className={`py-2.5 px-4 rounded-[10px] text-xs font-bold transition flex items-center justify-center gap-2 ${
                  role === UserRole.Customer
                    ? "bg-white dark:bg-[#242424] text-[#03045E] dark:text-[#7090FF] shadow-sm"
                    : "text-[#7E7E7E] dark:text-[#9A9FA5] hover:text-[#03045E] dark:hover:text-white"
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#03045E] dark:text-[#7090FF]" />
                <span>{lang === "en" ? "Customer" : "Macmiil"}</span>
              </button>
              <button
                type="button"
                onClick={() => setRole(UserRole.ShopOwner)}
                className={`py-2.5 px-4 rounded-[10px] text-xs font-bold transition flex items-center justify-center gap-2 ${
                  role === UserRole.ShopOwner
                    ? "bg-white dark:bg-[#242424] text-[#03045E] dark:text-[#7090FF] shadow-sm"
                    : "text-[#7E7E7E] dark:text-[#9A9FA5] hover:text-[#03045E] dark:hover:text-white"
                }`}
              >
                <Store className="w-3.5 h-3.5 text-[#03045E] dark:text-[#7090FF]" />
                <span>{lang === "en" ? "Vendor / Shop" : "Ganacsade / Dukaan"}</span>
              </button>
            </div>

            {/* Username Input */}
            <div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={lang === "en" ? "Username" : "Magaca isticmaalaha"}
                className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] transition shadow-sm"
              />
            </div>

            {/* Email Input */}
            <div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={lang === "en" ? "Email" : "Iimaylkaaga"}
                className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] transition shadow-sm"
              />
            </div>

            {/* Password Input */}
            <div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === "en" ? "Password" : "Furaha sirta ah"}
                className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] transition shadow-sm"
              />
            </div>

            {/* Vendor Shop Name Input (Only if Vendor selected) */}
            {role === UserRole.ShopOwner && (
              <div>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder={lang === "en" ? "Shop / Business Name" : "Magaca Dukaanka / Ganacsiga"}
                  className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] transition shadow-sm"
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
                className="w-4 h-4 rounded text-[#03045E] accent-[#03045E] border-gray-300 dark:border-gray-600"
              />
              <label htmlFor="terms-checkbox" className="text-[13px] text-[#7E7E7E] dark:text-[#9A9FA5] cursor-pointer select-none">
                {lang === "en" ? (
                  <>
                    I agree to <Link href="/terms" className="text-[#03045E] dark:text-[#7090FF] hover:underline">terms & Policy</Link>.
                  </>
                ) : (
                  <>
                    Waan aqbalay <Link href="/terms" className="text-[#03045E] dark:text-[#7090FF] hover:underline">shuruudaha & shuruucda</Link>.
                  </>
                )}
              </label>
            </div>

            {/* Brand Blue Submit Button matching brand.md */}
            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#03045E] hover:bg-[#020344] transition text-white w-full py-4 rounded-[10px] font-bold text-[16px] shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <span>{lang === "en" ? "Submit & Register" : "Diiwaangeli oo Dir"}</span>
              )}
            </button>
          </form>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
