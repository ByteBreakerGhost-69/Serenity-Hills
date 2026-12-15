import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { IntroCurtain } from "@/components/motion/IntroCurtain";
import { PageAnimations } from "@/components/motion/PageAnimations";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SITE_URL } from "@/content/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Serenity Hills — Immersive Estate Experience",
    template: "%s · Serenity Hills",
  },
  description:
    "Jelajahi konsep kawasan hunian Serenity Hills: masterplan interaktif, Private Villa dalam 3D, denah lantai, fasilitas, dan lanskap tropis. Seluruh visual bersifat konsep.",
  applicationName: "Serenity Hills",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Serenity Hills",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#101B2B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-screen antialiased">
        <a href="#konten" className="skip-link">
          Lewati ke konten
        </a>
        <IntroCurtain />
        <SmoothScroll />
        <PageAnimations />
        <MotionProvider>
          <Header />
          <main id="konten" tabIndex={-1} className="outline-none">
            {/* Transisi antarhalaman: cross-fade singkat lewat View Transitions (CSS di globals.css). */}
            <ViewTransition>{children}</ViewTransition>
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
