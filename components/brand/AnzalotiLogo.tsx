"use client";

import Link from "next/link";

interface AnzalotiLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  collapsed?: boolean;
  className?: string;
}

export default function AnzalotiLogo({
  href = "/",
  size = "md",
  collapsed = false,
  className = "",
}: AnzalotiLogoProps) {
  const iconSizeClasses = {
    sm: "w-8 h-8 rounded-lg text-base",
    md: "w-9 h-9 rounded-xl text-lg",
    lg: "w-11 h-11 rounded-2xl text-2xl",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const content = (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Brand Icon Badge - Blue square with white stylized 'A' */}
      <div
        className={`${iconSizeClasses[size]} bg-[#2F4EFF] text-white font-black flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden transition-transform duration-150 active:scale-95`}
      >
        <span className="relative z-10 tracking-tighter">A</span>
        {/* Subtle geometric light accent */}
        <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/20 pointer-events-none" />
      </div>

      {/* Wordmark (hidden if collapsed) */}
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSizeClasses[size]} font-black tracking-tight text-[#171717] dark:text-white transition-colors duration-150`}
          >
            Anzaloti
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4EFF] rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
}

