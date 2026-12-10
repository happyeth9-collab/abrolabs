import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Noto_Sans_Ethiopic, Unbounded } from "next/font/google";
import { Providers } from "@/components/Providers";
import { getSiteData } from "@/lib/data";
import "./globals.css";

// All four are variable fonts: one file per family covers every weight.
const display = Unbounded({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-ethiopic", display: "swap", preload: false });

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
  themeColor: "#f6f5f1",
  width: "device-width",
  initialScale: 1,
};

const THEME_BOOT = `try{var t=localStorage.getItem("abro-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getSiteData();
  const vars = {
    "--accent": settings.accent,
    "--accent2": settings.accent2,
    "--signal": settings.signal,
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      data-theme="light"
      className={`${display.variable} ${body.variable} ${mono.variable} ${ethiopic.variable}`}
      style={vars}
      suppressHydrationWarning
    >
      <head>
        {/* Apply a saved dark/light choice before first paint (no flash). Light is the default. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
