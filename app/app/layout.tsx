import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Toaster } from "@/components/ui/sonner";
import Providers from "./providers";

export const metadata: Metadata = {
  // Paylaşım görsellerinin mutlak adresi; yoksa Next "localhost:3000" yazar.
  metadataBase: new URL("https://munchlens.com"),
  title: "MunchLens — Fotoğrafla Kalori Takibi",
  description: "Yemek fotoğrafını çek, yapay zeka kalori ve besin değerlerini hesaplasın. Akıllı beslenme takibi.",
  keywords: ["kalori takibi", "diyet", "beslenme", "yapay zeka", "fotoğraf analizi"],
  manifest: "/manifest.json",
  openGraph: {
    title: "MunchLens — Fotoğrafla Kalori Takibi",
    description: "Yemek fotoğrafını çek, yapay zeka kalori ve besin değerlerini hesaplasın. Akıllı beslenme takibi.",
    type: "website",
    siteName: "MunchLens",
    locale: "tr_TR",
  },
  twitter: {
    card: "summary_large_image",
    title: "MunchLens — Fotoğrafla Kalori Takibi",
    description: "Yemek fotoğrafını çek, yapay zeka kalori ve besin değerlerini hesaplasın.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EDEBE6" },
    { media: "(prefers-color-scheme: dark)", color: "#131518" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning className={fontVariables}>
      <body className="antialiased">
        <Providers>
          {children}
          <Toaster richColors position="top-center" />
        </Providers>
      </body>
    </html>
  );
}
