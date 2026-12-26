import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OnboardingBanner } from "@/components/OnboardingBanner";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { GrainOverlay } from "@/components/editorial/GrainOverlay";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BIR SOAT — Vaqt bilan yordam ber. Vaqt bilan yordam ol.",
  description:
    "Toşkent şahridagi ijtimoiy vaqt almaşinuvi platformasi. Bilim va qobiliyatlaringizni vaqt kreditlariga almaştiring.",
  applicationName: "BIR SOAT",
  keywords: ["BIR SOAT", "vaqt banki", "Toşkent", "özaro yordam", "time bank"],
};

export const viewport: Viewport = {
  themeColor: "#F4F1EA",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uz"
      data-scroll-behavior="smooth"
      className={`${instrument.variable} ${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="font-sans antialiased min-h-screen flex flex-col text-[var(--ink)] bg-[var(--cream)]">
        <GrainOverlay />
        <AppProvider>
          <Navbar />
          <OnboardingBanner />
          <main id="main-content" className="flex-1 pb-24 md:pb-0">
            {children}
          </main>
          <Footer />
          <MobileBottomNav />
        </AppProvider>
      </body>
    </html>
  );
}
