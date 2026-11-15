"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { RefreshCw, AlertCircle, CheckCircle2, ShieldCheck, Mail, ArrowRight } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { getRoleRedirectUrl } from "@/lib/rbac";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  // Login mode: 'standard' (Username/Email + Password/OTP) or 'otp-step' (6-digit input)
  const [authMode, setAuthMode] = useState<"standard" | "otp-verify">("standard");
  const [usernameOrEmail, setUsernameOrEmail] = useState(searchParams.get("email") || "");
  const [passwordOrOtp, setPasswordOrOtp] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [authenticatorCode, setAuthenticatorCode] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [timer, setTimer] = useState(600); // 10 minutes countdown

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (authMode === "otp-verify" && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [authMode, timer]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Standard submission from login.jpg form
  const handleStandardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameOrEmail) {
      setError("Please enter your Username or Email address.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    // If passwordOrOtp is a 6-digit code, verify it directly
    if (/^\d{6}$/.test(passwordOrOtp.trim())) {
      await verifyOtpCode(passwordOrOtp.trim());
      return;
    }

    // Otherwise, dispatch instant OTP to email
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: usernameOrEmail }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.notFound) {
          setError("Account not found for this email. Please create an account first.");
        } else {
          setError(data.error || "Failed to authenticate. Please check your credentials.");
        }
        setIsLoading(false);
        return;
      }

      setSuccessMsg("Security OTP sent to your email. Enter code to continue.");
      setAuthMode("otp-verify");
      setTimer(600);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // OTP Verification
  const verifyOtpCode = async (code: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const signInRes = await signIn("email-otp", {
        email: usernameOrEmail,
        otp: code,
        totp: authenticatorCode,
        redirect: false,
      });

      if (signInRes?.error) {
        setError(signInRes.error);
        setIsLoading(false);
        return;
      }

      const session = await getSession();
      if (!session?.user?.role) {
        setError("Login succeeded but your session could not be loaded. Please try again.");
        setIsLoading(false);
        return;
      }
      if (session.user.twoFactorSetupRequired) {
        router.push("/security");
        router.refresh();
        return;
      }

      const targetDestination =
        callbackUrl !== "/" ? callbackUrl : getRoleRedirectUrl(session.user.role);
      router.push(targetDestination);
      router.refresh();
    } catch {
      setError("Login error. Please try again.");
      setIsLoading(false);
    }
  };

  // 6-digit OTP input handlers
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#171717] font-sans text-[#253D4E] dark:text-white transition-colors duration-200">
      <AuthHeader />

      {/* MAIN LOGIN BODY (Exact Replica of login.jpg) */}
      <main className="flex-1 max-w-[1280px] mx-auto px-4 sm:px-8 py-12 md:py-16 w-full flex items-center justify-center">
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-center">
          
          {/* Left Hero Image (Cropped 1:1 from login.jpg) */}
          <div className="w-full flex justify-center md:justify-end">
            <div className="relative w-full max-w-[480px] aspect-[470/556] rounded-[28px] overflow-hidden shadow-sm border border-[#ECECEC] dark:border-[#3D3D3D]">
              <Image
                src="/login-hero.png"
                alt="Person logging into Anzaloti store on laptop"
                fill
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          {/* Right Form Container (login.jpg layout) */}
          <div className="w-full max-w-[480px] mx-auto md:mx-0 flex flex-col justify-center">
            <h1 className="text-4xl sm:text-[42px] font-black text-[#253D4E] dark:text-white tracking-tight leading-tight mb-2">
              Login
            </h1>
            <p className="text-[14px] text-[#7E7E7E] dark:text-[#9A9FA5] mb-7 font-medium">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-[#3BB77E] font-semibold hover:underline">
                Create here
              </Link>
            </p>

            {/* Error & Dev Alerts */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-[#FF4747] text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[#34BF87] text-sm flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {authMode === "standard" ? (
              /* Standard login.jpg Form */
              <form onSubmit={handleStandardSubmit} className="space-y-5">
                <div>
                  <input
                    type="text"
                    required
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="Username or Email *"
                    className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
                  />
                </div>

                <div>
                  <input
                    type="password"
                    value={passwordOrOtp}
                    onChange={(e) => setPasswordOrOtp(e.target.value)}
                    placeholder="Your password *"
                    className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] transition shadow-sm"
                  />
                </div>

                <div className="flex items-center justify-between text-[13px] text-[#7E7E7E] dark:text-[#9A9FA5] pt-1 pb-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 rounded text-[#3BB77E] accent-[#3BB77E] border-gray-300 dark:border-gray-600"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!usernameOrEmail) {
                        setError("Enter your email first to receive a login OTP.");
                        return;
                      }
                      handleStandardSubmit(new Event("submit") as unknown as React.FormEvent);
                    }}
                    className="hover:text-[#3BB77E] transition"
                  >
                    Forgot your password?
                  </button>
                </div>

                {/* Dark Navy Button matching login.jpg */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#253D4E] dark:bg-[#2F4EFF] hover:bg-[#1E2E3B] dark:hover:bg-[#253ecb] transition text-white px-10 py-3.5 rounded-[10px] font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <span>Log in</span>
                  )}
                </button>
              </form>
            ) : (
              /* OTP 6-Digit Code Entry Step */
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  verifyOtpCode(otp.join(""));
                }}
                className="space-y-6"
              >
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                  System Admin and System Staff must also enter an authenticator-app code or a one-time recovery code.
                </p>
                <div>
                  <label className="block text-xs font-bold text-[#7E7E7E] dark:text-[#9A9FA5] uppercase tracking-wider mb-3">
                    Enter 6-Digit Verification Code
                  </label>
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className="w-full h-14 text-center text-2xl font-black text-[#253D4E] dark:text-white bg-white dark:bg-[#1E1E1E] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] focus:border-[#3BB77E] focus:ring-1 focus:ring-[#3BB77E] outline-none shadow-sm transition"
                      />
                    ))}
                  </div>

                  <div className="mt-4">
                    <label htmlFor="authenticator-code" className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#7E7E7E] dark:text-[#9A9FA5]">
                      Authenticator or recovery code (platform staff)
                    </label>
                    <input
                      id="authenticator-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={20}
                      value={authenticatorCode}
                      onChange={(event) => setAuthenticatorCode(event.target.value.toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 20))}
                      placeholder="6-digit code or 20-character recovery code"
                      className="h-12 w-full rounded-[10px] border border-[#ECECEC] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] text-[#253D4E] dark:text-white px-4 font-mono outline-none focus:border-[#3BB77E]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#7E7E7E] dark:text-[#9A9FA5]">
                  <span>Expires in: <strong className="text-[#253D4E] dark:text-white">{formatTimer(timer)}</strong></span>
                  <button
                    type="button"
                    onClick={() => handleStandardSubmit(new Event("submit") as unknown as React.FormEvent)}
                    className="text-[#3BB77E] font-semibold hover:underline"
                  >
                    Resend Code
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={isLoading || otp.join("").length !== 6}
                    className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-[10px] font-bold text-[15px] shadow-sm flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <span>Verify & Log In</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode("standard")}
                    className="px-4 py-3.5 border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] text-xs font-semibold text-[#7E7E7E] dark:text-[#9A9FA5] hover:text-[#253D4E] dark:hover:text-white"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <RefreshCw className="w-6 h-6 animate-spin text-[#2F4EFF]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
