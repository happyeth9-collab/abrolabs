import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Noto_Sans_Ethiopic, Unbounded } from "next/font/google";
import { Providers } from "@/components/Providers";
import { getSiteData } from "@/lib/data";
import { ORG_DESC, SITE_URL, ldJson, siteJsonLd } from "@/lib/seo";
import "./globals.css";

// All four are variable fonts: one file per family covers every weight.
const display = Unbounded({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-ethiopic", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "AbroLabs — Software, Web, IT & CCTV company in Addis Ababa, Ethiopia", template: "%s · AbroLabs" },
  description: ORG_DESC,
  applicationName: "AbroLabs",
  keywords: [
    "AbroLabs",
    "Abro Labs",
    "አብሮ ላብስ",
    "software company Ethiopia",
    "web development Addis Ababa",
    "website design Ethiopia",
    "mobile app development Ethiopia",
    "Telegram bot developer Ethiopia",
    "school ERP Ethiopia",
    "CCTV installation Addis Ababa",
    "network installation Sheger City",
    "UI/UX design Ethiopia",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "AbroLabs — We build it together",
    description: "Software, web, IT and CCTV company in Addis Ababa & Sheger City, Ethiopia.",
    url: SITE_URL,
    siteName: "AbroLabs",
    locale: "en_US",
    images: [{ url: "/brand/abrolabs-logo.png", alt: "AbroLabs logo" }],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "AbroLabs — We build it together", description: ORG_DESC, images: ["/brand/abrolabs-logo.png"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } } : {}),
};

/** Pages are static and refresh hourly; dashboard saves refresh them at once. */
export const revalidate = 3600;

export const viewport: Viewport = {
  themeColor: "#f6f5f1",
  width: "device-width",
  initialScale: 1,
};

const THEME_BOOT = `try{var t=localStorage.getItem("abro-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSiteData();
  const { settings } = data;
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
        {/* who AbroLabs is, for Google and AI assistants */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(siteJsonLd(data)) }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
