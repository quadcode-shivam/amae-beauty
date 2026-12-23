import type { Metadata } from "next";
import { Bodoni_Moda, Gochi_Hand, Inter, Libre_Caslon_Text, Mrs_Saint_Delafield } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const caslon = Libre_Caslon_Text({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-caslon" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni" });

const hand = Gochi_Hand({ subsets: ["latin"], weight: "400", variable: "--font-gochi" });
const sign = Mrs_Saint_Delafield({ subsets: ["latin"], weight: "400", variable: "--font-delafield" });

export const metadata: Metadata = {
  title: { default: "amaé beauty", template: "%s · amaé beauty" },
  description: "Lip colour made with Indian skin tones in mind.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${caslon.variable} ${bodoni.variable} ${hand.variable} ${sign.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
