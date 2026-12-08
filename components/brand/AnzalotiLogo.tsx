"use client";

import Link from "next/link";

interface AnzalotiLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  collapsed?: boolean;
  className?: string;
  inverted?: boolean;
}

export default function AnzalotiLogo({
  href = "/",
  size = "md",
  collapsed = false,
  className = "",
  inverted = false,
}: AnzalotiLogoProps) {
  const heightClasses = {
    sm: "h-8 sm:h-10",
    md: "h-9 sm:h-12 md:h-14",
    lg: "h-11 sm:h-14 md:h-16",
  };

  const collapsedSizeClasses = {
    sm: "w-9 h-9",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  const content = collapsed ? (
    <div
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden select-none ${collapsedSizeClasses[size]} ${className}`}
    >
      {inverted ? (
        <img
          src="/brand/ANZALOTI-Dark-Mode.png"
          alt="Anzaloti"
          className="h-full w-auto max-w-none object-cover object-left"
        />
      ) : (
        <>
          <img
            src="/brand/ANZALOTI-Light-Mode.png"
            alt="Anzaloti"
            className="h-full w-auto max-w-none object-cover object-left block dark:hidden"
          />
          <img
            src="/brand/ANZALOTI-Dark-Mode.png"
            alt="Anzaloti"
            className="h-full w-auto max-w-none object-cover object-left hidden dark:block"
          />
        </>
      )}
    </div>
  ) : (
    <div className={`inline-flex items-center shrink-0 select-none ${className}`}>
      {inverted ? (
        <img
          src="/brand/ANZALOTI-Dark-Mode.png"
          alt="Anzaloti"
          className={`${heightClasses[size]} w-auto object-contain scale-[1.04] sm:scale-[1.08] origin-left`}
        />
      ) : (
        <>
          <img
            src="/brand/ANZALOTI-Light-Mode.png"
            alt="Anzaloti"
            className={`${heightClasses[size]} w-auto object-contain scale-[1.04] sm:scale-[1.08] origin-left block dark:hidden`}
          />
          <img
            src="/brand/ANZALOTI-Dark-Mode.png"
            alt="Anzaloti"
            className={`${heightClasses[size]} w-auto object-contain scale-[1.04] sm:scale-[1.08] origin-left hidden dark:block`}
          />
        </>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#03045E] rounded-xl"
      >
        {content}
      </Link>
    );
  }

  return content;
}
