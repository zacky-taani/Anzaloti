"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail, KeyRound, ArrowRight, RefreshCw, AlertCircle, CheckCircle2, Shield } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  // Step state: 1 = Enter Email, 2 = Enter OTP
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [timer, setTimer] = useState(600); // 10 minutes countdown

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Step 1: Send OTP to Email
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.notFound) {
          setError("Akoon laguma helin email-kan. Fadlan marka hore is diiwaangeli / Account not found. Please register first.");
        } else {
          setError(data.error || "Failed to send OTP code.");
        }
        setIsLoading(false);
        return;
      }

      setSuccessMsg(data.message);
      if (data.devOtp) {
        setDevOtp(data.devOtp);
      }
      setStep(2);
      setTimer(600);
    } catch {
      setError("Cilad ayaa dhacday. Fadlan isku day mar kale / Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Handle OTP input changes
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  // Step 2: Verify OTP and sign in
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setError("Fadlan geli dhammaan 6-da god ee koodhka / Please enter all 6 digits.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Verify OTP with our API
      const verifyRes = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData.success) {
        setError(verifyData.error || "Koodhka OTP-gu waa khalad / Invalid OTP code.");
        setIsLoading(false);
        return;
      }

      // 2. Sign in with NextAuth Credentials
      const signInRes = await signIn("email-otp", {
        email,
        otp: otpCode,
        redirect: false,
      });

      if (signInRes?.error) {
        setError(signInRes.error);
        setIsLoading(false);
        return;
      }

      // 3. Route to role destination
      const targetDestination = callbackUrl !== "/" ? callbackUrl : verifyData.redirectUrl;
      router.push(targetDestination);
      router.refresh();
    } catch {
      setError("Cilad ayaa dhacday xilliga gelitaanka / Login error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
      <AuthHeader />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full flex items-center justify-center">
        <div className="w-full bg-white rounded-3xl border border-[#E6E8EC] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
          
          {/* Left Column: Visual Brand Card */}
          <div className="bg-gradient-to-br from-[#3B59E4] to-[#2036A1] p-10 flex flex-col justify-between text-white relative overflow-hidden hidden md:flex">
            <div className="z-10">
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-wider backdrop-blur-sm border border-white/20">
                Somalia's Premier Marketplace
              </span>
              <h2 className="text-3xl font-black mt-6 leading-tight">
                Duni aad wax walba ka heli karto, <span className="text-[#FE974A]">oo gacantaada ku jirta.</span>
              </h2>
              <p className="mt-4 text-white/80 text-sm leading-relaxed">
                Log in securely using email OTP verification. Access your vendor store, courier dispatch routes, or customer orders seamlessly.
              </p>
            </div>

            <div className="space-y-4 z-10 my-8">
              <div className="flex items-center gap-3 bg-white/10 p-3.5 rounded-2xl backdrop-blur-sm border border-white/10">
                <div className="p-2 bg-[#FE974A] rounded-xl text-white">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Password-less Security</h4>
                  <p className="text-xs text-white/70">Single-use encrypted OTP codes sent to your inbox</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/10 p-3.5 rounded-2xl backdrop-blur-sm border border-white/10">
                <div className="p-2 bg-[#34BF87] rounded-xl text-white">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Automatic Surface Routing</h4>
                  <p className="text-xs text-white/70">Instantly connects admins, vendors, couriers, and buyers</p>
                </div>
              </div>
            </div>

            <div className="z-10 text-xs text-white/60 pt-4 border-t border-white/10">
              Anzaloti &bull; E-Commerce & Logistic Network
            </div>

            {/* Decorative background circle */}
            <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          </div>

          {/* Right Column: Form Area */}
          <div className="p-8 sm:p-12 flex flex-col justify-center">
            {step === 1 ? (
              <div>
                <h1 className="text-3xl font-black text-[#02061D] tracking-tight">
                  Gal Akoonkaaga / Login
                </h1>
                <p className="mt-2 text-sm text-[#6F767E]">
                  Akoon ma lihid? / Don't have an account?{" "}
                  <Link href="/register" className="font-semibold text-[#3B59E4] hover:underline">
                    Isdiiwaangeli / Create here
                  </Link>
                </p>

                {error && (
                  <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-[#FF4747] text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSendOtp} className="mt-8 space-y-5">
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
                        placeholder="tusaale@email.com"
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#E6E8EC] bg-white text-[#02061D] placeholder-[#6F767E] focus:outline-none focus:ring-2 focus:ring-[#3B59E4] focus:border-transparent text-sm transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-4 px-6 rounded-xl bg-[#3B59E4] hover:bg-[#2F47B8] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Dirayaa Koodhka... / Sending OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Dir Koodhka Xaqiijinta / Send OTP Code</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <h1 className="text-3xl font-black text-[#02061D] tracking-tight">
                  Xaqiiji Koodhka / Enter OTP
                </h1>
                <p className="mt-2 text-sm text-[#6F767E]">
                  Koodh 6-god ah ayaa loo diray / A 6-digit code was sent to:{" "}
                  <strong className="text-[#02061D]">{email}</strong>
                </p>

                {devOtp && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#3B59E4] font-mono">
                    <strong>[Dev Local Mode OTP]:</strong> {devOtp}
                  </div>
                )}

                {error && (
                  <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-[#FF4747] text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && !error && (
                  <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#34BF87] text-sm flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#02061D] mb-3 text-center">
                      6-Digit Verification Code
                    </label>
                    <div className="flex justify-center gap-2 sm:gap-3">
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
                          className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold font-mono rounded-xl border-2 border-[#E6E8EC] focus:border-[#3B59E4] focus:ring-2 focus:ring-[#3B59E4]/20 outline-none transition bg-white"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#6F767E]">
                    <span>
                      Waqtiga haray / Expires in:{" "}
                      <strong className="text-[#02061D] font-mono">{formatTimer(timer)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isLoading}
                      className="text-[#3B59E4] font-semibold hover:underline"
                    >
                      Dib u dir / Resend Code
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || otp.join("").length !== 6}
                    className="w-full py-4 px-6 rounded-xl bg-[#3B59E4] hover:bg-[#2F47B8] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Hubinayaa... / Verifying...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>Xaqiiji & Gal / Verify & Continue</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setOtp(["", "", "", "", "", ""]);
                      setError(null);
                    }}
                    className="w-full text-center text-xs text-[#6F767E] hover:text-[#02061D] transition"
                  >
                    &larr; Beddel email-ka / Change email address
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
