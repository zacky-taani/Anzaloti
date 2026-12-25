"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-white font-sans text-[#171717]">
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-sm text-[#6B7280]">The error has been recorded. Please try again.</p>
          <button
            onClick={reset}
            className="rounded-lg bg-[#171717] px-5 py-3 font-bold text-white"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
