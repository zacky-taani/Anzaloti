"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Search } from "lucide-react";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import { useLanguageStore } from "@/lib/i18n";

export default function NotFound() {
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);
  const [keyword, setKeyword] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (keyword.trim()) {
      router.push(`/search?q=${encodeURIComponent(keyword.trim())}`);
    } else {
      router.push("/search");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black font-sans text-[#171717] dark:text-white transition-colors duration-200">
      <AuthHeader />

      <main className="flex-1 w-full">
        <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 text-center sm:py-20">
          <Image
            src="/404-mark.png"
            alt=""
            width={420}
            height={180}
            priority
            className="h-auto w-[240px] sm:w-[320px] dark:brightness-125"
          />

          <h1 className="mt-6 text-3xl font-black tracking-tight text-[#171717] dark:text-white sm:text-5xl">
            {lang === "en" ? "Page Not Found" : "Bogga Lama Helin"}
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#6B7280] dark:text-[#9A9FA5] sm:text-base">
            {lang === "en" ? (
              <>
                The link you clicked may be broken or the page may have been moved.
                Visit the{" "}
                <Link href="/" className="font-semibold text-[#03045E] hover:underline dark:text-[#E1EAFF]">
                  Homepage
                </Link>{" "}
                or{" "}
                <Link href="/contact" className="font-semibold text-[#03045E] hover:underline dark:text-[#E1EAFF]">
                  Contact
                </Link>{" "}
                us about the problem.
              </>
            ) : (
              <>
                Link-ga aad gujisay wuu jabay ama bogga waa la raray.
                Booqo{" "}
                <Link href="/" className="font-semibold text-[#03045E] hover:underline dark:text-[#E1EAFF]">
                  Bogga Hore
                </Link>{" "}
                ama{" "}
                <Link href="/contact" className="font-semibold text-[#03045E] hover:underline dark:text-[#E1EAFF]">
                  Nala soo xiriir
                </Link>{" "}
                haddii dhibaato jirto.
              </>
            )}
          </p>

          <form onSubmit={handleSearch} className="relative mt-8 w-full max-w-md">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={lang === "en" ? "Enter keyword..." : "Geli ereyga raadinta..."}
              className="h-12 w-full rounded-full border border-[#CCCBD0] bg-white pl-5 pr-12 text-sm text-[#171717] outline-none transition placeholder:text-[#6B7280] focus:border-[#03045E] dark:border-[#3D3D3D] dark:bg-black dark:text-white dark:placeholder:text-[#9A9FA5] dark:focus:border-[#E1EAFF]"
            />
            <button
              type="submit"
              aria-label={lang === "en" ? "Search" : "Raadi"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] transition hover:text-[#03045E] dark:text-[#9A9FA5] dark:hover:text-[#E1EAFF]"
            >
              <Search aria-hidden="true" className="h-5 w-5" />
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#03045E] px-7 py-3 text-sm font-bold text-white shadow-md shadow-[#03045E]/20 transition hover:bg-[#020344]"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            {lang === "en" ? "Back To Home Page" : "Ku noqo Bogga Hore"}
          </Link>
        </section>

        <section className="mx-auto mb-14 w-full max-w-[1200px] px-4 sm:px-8">
          <div className="overflow-hidden rounded-[28px] border border-[#CCCBD0] bg-[#EFF4FF] dark:border-[#3D3D3D] dark:bg-black">
            <div className="grid items-center gap-8 lg:grid-cols-2">
              <div className="px-6 py-10 sm:px-10 lg:py-14">
                <h2 className="text-3xl font-black leading-tight tracking-tight text-[#171717] dark:text-white sm:text-4xl">
                  {lang === "en"
                    ? "Find everything you need from verified Anzaloti shops"
                    : "Ka hel wax kasta oo aad u baahan tahay dukaamada Anzaloti"}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6B7280] dark:text-[#9A9FA5] sm:text-base">
                  {lang === "en"
                    ? "Electronics, fashion, groceries, furniture, and daily essentials from trusted Somali merchants."
                    : "Elektaroonig, dhar, raashin, alaabta guriga, iyo baahida maalinlaha ah oo ka timid ganacsatada Soomaaliyeed."}
                </p>
                <Link
                  href="/vendors"
                  className="mt-6 inline-flex items-center rounded-full bg-[#03045E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#020344]"
                >
                  {lang === "en" ? "Browse Shops" : "Daawo Dukaamada"}
                </Link>
              </div>
              <div className="relative min-h-[240px] lg:min-h-[340px]">
                <Image
                  src="/404-shopper.jpg"
                  alt={lang === "en" ? "Somali man shopping Anzaloti marketplace products" : "Nin Soomaaliyeed oo daawanaya alaabta suuqa Anzaloti"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-[70%_center]"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <AuthFooter />
    </div>
  );
}
