"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export default function ThemeToggle({
  className = "",
  showLabel = false,
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");

    const handleThemeChange = () => {
      const darkActive = document.documentElement.classList.contains("dark");
      setTheme(darkActive ? "dark" : "light");
    };

    window.addEventListener("anzaloti-theme-changed", handleThemeChange);
    return () => window.removeEventListener("anzaloti-theme-changed", handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);

    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    try {
      localStorage.setItem("anzaloti_theme", nextTheme);
      document.cookie = `anzaloti_theme=${nextTheme}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {}

    window.dispatchEvent(new Event("anzaloti-theme-changed"));
  };

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className={`w-9 h-9 rounded-xl flex items-center justify-center border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#6B7280] dark:text-[#9A9FA5] opacity-0 ${className}`}
      >
        <Moon aria-hidden="true" className="w-[16px] h-[16px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={`h-9 px-2.5 rounded-xl flex items-center justify-center gap-2 border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] text-[#171717] dark:text-white hover:border-[#03045E] dark:hover:border-[#03045E] transition-all duration-150 active:scale-90 shadow-xs select-none ${className}`}
    >
      {theme === "dark" ? (
        <>
          <Sun aria-hidden="true" className="w-[16px] h-[16px] text-[#FE974A] transition-transform duration-200 rotate-0 hover:rotate-45" />
          {showLabel && <span className="text-xs font-bold">Light</span>}
        </>
      ) : (
        <>
          <Moon aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] transition-transform duration-200" />
          {showLabel && <span className="text-xs font-bold">Dark</span>}
        </>
      )}
    </button>
  );
}

