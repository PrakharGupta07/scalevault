import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@/components/Analytics";
import { MotionController } from "@/components/motion/MotionController";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { PwaController } from "@/components/pwa/PwaController";
import { defaultSeason, seasonBootScript } from "@/lib/season";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ScaleVault — Diecast & Collectible Cars",
  description:
    "Every miniature has a story. Shop curated diecast and collectible cars, hand-picked and shipped across India.",
  applicationName: "ScaleVault",
  appleWebApp: { capable: true, title: "ScaleVault", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const season = defaultSeason();
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-season={season}
      suppressHydrationWarning
      className={`${bodoni.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: seasonBootScript() }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Analytics />
        <MotionController />
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileTabBar />
          <PwaController />
        </CartProvider>
      </body>
    </html>
  );
}
