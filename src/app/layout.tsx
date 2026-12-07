import type { Metadata } from "next";
import localFont from "next/font/local";
import { PoweredByFooter } from "@/components/PoweredByFooter";
import "./globals.css";

/** Self-hosted so `next build` does not fetch Google Fonts (flaky on Vercel). */
const outfit = localFont({
  src: [
    { path: "./fonts/Outfit-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Outfit-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Outfit-latin-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Outfit-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-outfit",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const cormorant = localFont({
  src: [
    {
      path: "./fonts/CormorantGaramond-latin-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/CormorantGaramond-latin-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/CormorantGaramond-latin-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: "Abai Lodges & Spa — Guest Feedback",
  description:
    "Front-desk guest feedback for Abai Lodges & Spa. Exclusivity Redefined.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${cormorant.variable} font-sans antialiased`}>
        {children}
        <PoweredByFooter />
      </body>
    </html>
  );
}
