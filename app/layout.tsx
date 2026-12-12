import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, Sometype_Mono } from "next/font/google";
import "./globals.css";
import AuthSessionProvider from "@/components/auth/AuthSessionProvider";
import "leaflet/dist/leaflet.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const sometypeMono = Sometype_Mono({
  subsets: ["latin"],
  variable: "--font-sometype-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anzaloti — Somali Multi-Vendor E-Commerce Marketplace",
  description:
    "Dunida oo dhan, gacantaada ku jirta. Anzaloti connects consumers with verified Somali retailers and same-day delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="so" suppressHydrationWarning className={`${inter.variable} ${plusJakartaSans.variable} ${sometypeMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                var stored = localStorage.getItem('anzaloti_theme');
                if (!stored) {
                  var match = document.cookie.match(/anzaloti_theme=([^;]+)/);
                  if (match) stored = match[1];
                }
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (stored === 'dark' || (!stored && prefersDark)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();`,
          }}
        />
      </head>
      <body suppressHydrationWarning className="antialiased min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-150">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
