"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Mail,
  RefreshCw,
} from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { maskEmail, passwordInput } from "@/lib/auth-input";
import { useLanguageStore } from "@/lib/i18n";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const lang = useLanguageStore((state) => state.lang);
  const rawCallback = searchParams.get("callbackUrl") || "/";
  const callbackUrl = /^\/(?![\/\\])[^\\]*$/.test(rawCallback) ? rawCallback : "/";

  const initialEmail = searchParams.get("email") || "";
  const isRegistered = searchParams.get("verify") === "1";

  // Login mode: 'standard' (Username/Email + Password/OTP) or 'otp-step' (6-digit input)
  const [authMode, setAuthMode] = useState<"standard" | "otp-verify">(
    isRegistered ? "otp-verify" : "standard"
  );
  const [usernameOrEmail, setUsernameOrEmail] = useState(initialEmail);
  const [passwordOrOtp, setPasswordOrOtp] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [authenticatorCode, setAuthenticatorCode] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(
    isRegistered
      ? (lang === "en" ? `Verification code sent to ${maskEmail(initialEmail)}.` : `Koodhka waxaa loo diray ${maskEmail(initialEmail)}.`)
      : null
  );
  const [timer, setTimer] = useState(600); // 10 minutes countdown

  const [resendCooldown, setResendCooldown] = useState(isRegistered ? 60 : 0);
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const tick = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    return () => clearTimeout(tick);
  }, [resendCooldown]);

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
  const handleStandardSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!usernameOrEmail) {
      setError(
        lang === "en"
          ? "Please enter your Email or Phone address."
          : "Fadlan geli Magacaaga ama cinwaankaaga Iimaylka."
      );
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    // If user entered a password, authenticate directly with credentials
    if (passwordOrOtp.trim().length > 0) {
      try {
        const signInRes = await signIn("credentials", {
          email: usernameOrEmail.trim(),
          password: passwordOrOtp,
          redirect: false,
        });

        if (signInRes?.ok && !signInRes.error) {
          const session = await getSession();
          if (session?.user?.twoFactorSetupRequired) {
            router.push("/security");
            router.refresh();
            return;
          }
          const target = callbackUrl;
          router.push(target);
          router.refresh();
          return;
        }

        if (signInRes?.error === "EMAIL_VERIFICATION_REQUIRED") {
          showVerification();
          setIsLoading(false);
          return;
        }
        if (signInRes?.error) {
          setError(signInRes.error);
          setIsLoading(false);
          return;
        }
      } catch {
        setError(
          lang === "en"
            ? "Authentication error. Please check your credentials."
            : "Khalad ayaa ka dhacay xaqiijinta. Fadlan hubi furahaaga sirta ah."
        );
        setIsLoading(false);
        return;
      }
    }

    setResetMode(false);
    await requestOtp("login");
  };

  function showVerification() {
    const destination = maskEmail(usernameOrEmail.trim());
    setSuccessMsg(destination ? (lang === "en" ? `Verification code sent to ${destination}.` : `Koodhka waxaa loo diray ${destination}.`) : (lang === "en" ? "Verification code sent to the email linked to this account." : "Koodhka waxaa loo diray iimaylka koontada."));
    setAuthMode("otp-verify");
    setOtp(["", "", "", "", "", ""]);
    setTimer(600);
    setResendCooldown(60);
  }

  async function requestOtp(purpose: "login" | "password-reset" = resetMode ? "password-reset" : "login") {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: usernameOrEmail, purpose }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (Number.isInteger(data.retryAfter)) setResendCooldown(data.retryAfter);
        if (data.notFound) {
          setError(
            lang === "en"
              ? "Account not found for this email. Please create an account first."
              : "Lagama helin koonto iimaylkan. Fadlan marka hore sameyso koonto."
          );
        } else {
          setError(
            data.error ||
              (lang === "en"
                ? "Failed to authenticate. Please check your credentials."
                : "Xaqiijintu way fashilantay. Fadlan hubi xogtaada.")
          );
        }
        setIsLoading(false);
        return;
      }

      showVerification();
    } catch {
      setError(
        lang === "en"
          ? "Network error. Please try again."
          : "Khalad xagga xiriirka ah. Fadlan mar kale isku day."
      );
    } finally {
      setIsLoading(false);
    }
  }

  // OTP Verification
  const verifyOtpCode = async (code: string) => {
    if (resetMode && !passwordInput.safeParse(newPassword).success) {
      setError(lang === "en" ? "Choose a password of at least 8 characters and no more than 72 bytes." : "Dooro fure sir ah oo ugu yaraan 8 xaraf ah.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const signInRes = await signIn("email-otp", {
        email: usernameOrEmail,
        otp: code,
        totp: authenticatorCode,
        ...(resetMode ? { newPassword } : {}),
        redirect: false,
      });

      if (signInRes?.error) {
        setError(signInRes.error);
        setIsLoading(false);
        return;
      }

      const session = await getSession();
      if (!session?.user?.role) {
        setError(
          lang === "en"
            ? "Login succeeded but your session could not be loaded. Please try again."
            : "Gelitaanku wuu guulaystay laakiin fadhigaaga lama soo shubi karin. Fadlan mar kale isku day."
        );
        setIsLoading(false);
        return;
      }
      if (session.user.twoFactorSetupRequired) {
        router.push("/security");
        router.refresh();
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError(
        lang === "en"
          ? "Login error. Please try again."
          : "Khalad ayaa ka dhacay gelitaanka. Fadlan mar kale isku day."
      );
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
                alt="Young Somali woman logging into Anzaloti store on laptop"
                fill
                priority
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          {/* Right Form Container (login.jpg layout) */}
          <div className="w-full max-w-[480px] mx-auto md:mx-0 flex flex-col justify-center">
            <h1 className="text-4xl sm:text-[42px] font-black text-[#253D4E] dark:text-white tracking-tight leading-tight mb-2">
              {lang === "en" ? "Login" : "Gal Koontada"}
            </h1>
            <p className="text-[14px] text-[#7E7E7E] dark:text-[#9A9FA5] mb-7 font-medium">
              {lang === "en" ? "Don't have an account?" : "Miyaanad koonto lahayn?"}{" "}
              <Link href="/register" className="text-[#03045E] dark:text-[#7090FF] font-semibold hover:underline">
                {lang === "en" ? "Create here" : "Ka sameyso halkan"}
              </Link>
            </p>

            {/* Error & Dev Alerts */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-[#FF4747] text-sm flex items-start gap-3">
                <AlertCircle aria-hidden="true" className="w-[20px] h-[20px] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[#34BF87] text-sm flex items-start gap-3">
                <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] shrink-0 mt-0.5" />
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
                    placeholder={lang === "en" ? "Email or Phone *" : "Magaca isticmaalaha ama Iimaylka *"}
                    className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] transition shadow-sm"
                  />
                </div>

                <div>
                  <input
                    type="password"
                    value={passwordOrOtp}
                    onChange={(e) => setPasswordOrOtp(e.target.value)}
                    placeholder={lang === "en" ? "Your password *" : "Furahaaga sirta ah *"}
                    className="w-full h-[58px] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] px-5 text-[15px] text-[#253D4E] dark:text-white placeholder-[#838383] dark:placeholder-[#6B7280] bg-white dark:bg-[#1E1E1E] outline-none focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] transition shadow-sm"
                  />
                </div>

                <div className="flex items-center justify-between text-[13px] text-[#7E7E7E] dark:text-[#9A9FA5] pt-1 pb-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 rounded text-[#03045E] accent-[#03045E] border-gray-300 dark:border-gray-600"
                    />
                    <span>{lang === "en" ? "Remember me" : "I xasuuso"}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!usernameOrEmail) {
                        setError(
                          lang === "en"
                            ? "Enter your email first to receive a login OTP."
                            : "Geli iimaylkaaga marka hore si lagugu soo diro lambarka sirta ah."
                        );
                        return;
                      }
                      setResetMode(true);
                      void requestOtp("password-reset");
                    }}
                    className="hover:text-[#03045E] dark:hover:text-[#7090FF] transition"
                  >
                    {lang === "en" ? "Forgot your password?" : "Ma ilowday furahaaga?"}
                  </button>
                </div>

                {/* Brand Blue Button matching brand.md */}
                <button aria-label={lang === "en" ? "Log in" : "Gal"}
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#03045E] hover:bg-[#020344] transition text-white px-10 py-3.5 rounded-[10px] font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw aria-hidden="true" className="w-[20px] h-[20px] animate-spin motion-reduce:animate-none" />
                  ) : (
                    <span>{lang === "en" ? "Log in" : "Gal"}</span>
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
                  {lang === "en"
                    ? "System Admin and System Staff must also enter an authenticator-app code or a one-time recovery code."
                    : "Maamulayaasha iyo shaqaalaha nidaamka waa inay sidoo kale geliyaan koodhka Authenticator-ka ama koodhka soo kabashada."}
                </p>

                <div>
                  <label className="block text-xs font-bold text-[#7E7E7E] dark:text-[#9A9FA5] uppercase tracking-wider mb-3">
                    {lang === "en" ? "Enter 6-Digit Verification Code" : "Geli 6-da Lambar ee Xaqiijinta"}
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
                        className="w-full h-14 text-center text-2xl font-black text-[#253D4E] dark:text-white bg-white dark:bg-[#1E1E1E] border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] focus:border-[#03045E] focus:ring-1 focus:ring-[#03045E] outline-none shadow-sm transition"
                      />
                    ))}
                  </div>

                  <div className="mt-4">
                    <label htmlFor="authenticator-code" className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#7E7E7E] dark:text-[#9A9FA5]">
                      {lang === "en"
                        ? "Authenticator or recovery code (platform staff)"
                        : "Koodhka Authenticator-ka ama soo-kabashada (Shaqaalaha Nidaamka)"}
                    </label>
                    <input
                      id="authenticator-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={20}
                      value={authenticatorCode}
                      onChange={(event) => setAuthenticatorCode(event.target.value.toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 20))}
                      placeholder={
                        lang === "en"
                          ? "6-digit code or 20-character recovery code"
                          : "Koodhka 6-lambar ah ama koodhka soo kabashada 20-xaraf ah"
                      }
                      className="h-12 w-full rounded-[10px] border border-[#ECECEC] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] text-[#253D4E] dark:text-white px-4 font-mono outline-none focus:border-[#03045E]"
                    />
                  </div>
                </div>

                {resetMode && (
                  <label className="block text-xs font-semibold">
                    {lang === "en" ? "New password" : "Furaha sirta cusub"}
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      className="mt-2 h-12 w-full rounded-[10px] border border-[#ECECEC] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] px-4"
                    />
                  </label>
                )}

                <div className="flex items-center justify-between text-xs text-[#7E7E7E] dark:text-[#9A9FA5]">
                  <span>
                    {lang === "en" ? "Expires in: " : "Wuxuu dhacayaa: "}
                    <strong className="text-[#253D4E] dark:text-white">{formatTimer(timer)}</strong>
                  </span>
                  <button
                    type="button"
                    disabled={isLoading || resendCooldown > 0}
                    onClick={() => void (usernameOrEmail.includes("@") ? requestOtp() : handleStandardSubmit())}
                    className="text-[#03045E] dark:text-[#7090FF] font-semibold hover:underline"
                  >
                    {lang === "en" ? "Resend Code" : "Dib U Dir Koodhka"}{resendCooldown > 0 && ` (${resendCooldown}s)`}
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button aria-label={lang === "en" ? "Verify & Log In" : "Xaqiiji oo Gal"}
                    type="submit"
                    disabled={isLoading || timer <= 0 || otp.join("").length !== 6}
                    className="bg-[#03045E] hover:bg-[#020344] transition text-white px-8 py-3.5 rounded-[10px] font-bold text-[15px] shadow-sm flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <RefreshCw aria-hidden="true" className="w-[20px] h-[20px] animate-spin motion-reduce:animate-none" />
                    ) : (
                      <span>{lang === "en" ? "Verify & Log In" : "Xaqiiji oo Gal"}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode("standard"); setResetMode(false); setNewPassword(""); }}
                    className="px-4 py-3.5 border border-[#ECECEC] dark:border-[#3D3D3D] rounded-[10px] text-xs font-semibold text-[#7E7E7E] dark:text-[#9A9FA5] hover:text-[#253D4E] dark:hover:text-white"
                  >
                    {lang === "en" ? "Back" : "Dib u noqo"}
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
          <RefreshCw aria-hidden="true" className="w-[24px] h-[24px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
