import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Noto_Sans_Ethiopic, Unbounded } from "next/font/google";
import { Providers } from "@/components/Providers";
import { getSiteData } from "@/lib/data";
import "./globals.css";

const display = Unbounded({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], weight: ["400", "500", "600"], variable: "--font-ethiopic", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://abrolabs.vercel.app"),
  title: { default: "AbroLabs — We build it together", template: "%s · AbroLabs" },
  description:
    "AbroLabs builds websites, mobile apps, Telegram bots, school & business ERP systems, networks and CCTV across Addis Ababa and Sheger City, Ethiopia.",
  keywords: ["AbroLabs", "web development Ethiopia", "Addis Ababa", "Sheger City", "ERP", "Telegram bot", "CCTV", "UI/UX"],
  openGraph: {
    title: "AbroLabs — We build it together",
    description: "Software, web, IT and design lab in Addis Ababa & Sheger City.",
    images: ["/brand/abrolabs-logo.png"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#07080d",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getSiteData();
  const vars = {
    "--accent": settings.accent,
    "--accent2": settings.accent2,
    "--signal": settings.signal,
  } as React.CSSProperties;

  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${ethiopic.variable}`} style={vars}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
