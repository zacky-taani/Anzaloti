"use client";

import { signOut, useSession } from "next-auth/react";
import { Globe, LogOut, Moon, Settings, ShieldCheck, UserRound } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { useLanguageStore } from "@/lib/i18n";

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const user = session?.user;

  return (
    <div className="space-y-6 font-sans text-[#171717] dark:text-white">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-[#171717] dark:text-white">
          {lang === "en" ? "Settings" : "Habaynta"}
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9A9FA5]">
          {lang === "en"
            ? "Manage your admin account, language, and appearance."
            : "Maamul akoonkaaga, luqadda, iyo muuqaalka dashboard-ka."}
        </p>
      </div>

      <section className="rounded-2xl border border-[#CCCBD0] bg-white p-6 shadow-sm dark:border-[#3D3D3D] dark:bg-black">
        <div className="mb-5 flex items-center gap-3">
          <UserRound aria-hidden="true" className="h-6 w-6 text-[#03045E] dark:text-[#E1EAFF]" />
          <h2 className="text-lg font-bold">{lang === "en" ? "Account" : "Akoonka"}</h2>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Name" : "Magaca"}
            </dt>
            <dd className="mt-1 text-sm font-semibold">{user?.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Email" : "Iimaylka"}
            </dt>
            <dd className="mt-1 text-sm font-semibold">{user?.email || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9A9FA5]">
              {lang === "en" ? "Role" : "Doorka"}
            </dt>
            <dd className="mt-1 text-sm font-semibold">{user?.role || "—"}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-[#CCCBD0] bg-white p-6 shadow-sm dark:border-[#3D3D3D] dark:bg-black">
        <div className="mb-5 flex items-center gap-3">
          <ShieldCheck aria-hidden="true" className="h-6 w-6 text-[#34BF87]" />
          <h2 className="text-lg font-bold">{lang === "en" ? "Sign-in" : "Gelitaanka"}</h2>
        </div>
        <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5]">
          {lang === "en"
            ? "Admin access uses your email, password, and the email verification code. An authenticator app is not required."
            : "Gelitaanka admin wuxuu isticmaalaa iimayl, password, iyo koodhka xaqiijinta ee iimaylka. Authenticator looma baahna."}
        </p>
      </section>

      <section className="rounded-2xl border border-[#CCCBD0] bg-white p-6 shadow-sm dark:border-[#3D3D3D] dark:bg-black">
        <div className="mb-5 flex items-center gap-3">
          <Moon aria-hidden="true" className="h-6 w-6 text-[#03045E] dark:text-[#E1EAFF]" />
          <h2 className="text-lg font-bold">{lang === "en" ? "Appearance" : "Muuqaalka"}</h2>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5]">
            {lang === "en" ? "Switch between light mode and dark mode." : "U beddel iftiin ama madow."}
          </p>
          <ThemeToggle showLabel />
        </div>
      </section>

      <section className="rounded-2xl border border-[#CCCBD0] bg-white p-6 shadow-sm dark:border-[#3D3D3D] dark:bg-black">
        <div className="mb-5 flex items-center gap-3">
          <Globe aria-hidden="true" className="h-6 w-6 text-[#03045E] dark:text-[#E1EAFF]" />
          <h2 className="text-lg font-bold">{lang === "en" ? "Language" : "Luqadda"}</h2>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              lang === "en"
                ? "bg-[#03045E] text-white"
                : "border border-[#CCCBD0] text-[#171717] dark:border-[#3D3D3D] dark:text-white"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("so")}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              lang === "so"
                ? "bg-[#03045E] text-white"
                : "border border-[#CCCBD0] text-[#171717] dark:border-[#3D3D3D] dark:text-white"
            }`}
          >
            Soomaali
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[#CCCBD0] bg-white p-6 shadow-sm dark:border-[#3D3D3D] dark:bg-black">
        <div className="mb-5 flex items-center gap-3">
          <Settings aria-hidden="true" className="h-6 w-6 text-[#03045E] dark:text-[#E1EAFF]" />
          <h2 className="text-lg font-bold">{lang === "en" ? "Session" : "Fadhiga"}</h2>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171717] px-4 py-2.5 text-sm font-bold text-white dark:bg-white dark:text-[#171717]"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          {lang === "en" ? "Sign out" : "Ka bax"}
        </button>
      </section>
    </div>
  );
}
