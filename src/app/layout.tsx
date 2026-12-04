import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeSweepOverlay } from "@/components/tai-ui/ThemeSweepOverlay";
import { TaiAssistantWidget } from "@/components/tai-ui/TaiAssistantWidget";
import { ComingSoonRedirect } from "@/components/platform/ComingSoonRedirect";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans-local",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono-local",
});

const barlowHero = localFont({
  src: "./fonts/BarlowCondensed-Bold.woff2",
  weight: "700",
  style: "normal",
  display: "swap",
  variable: "--font-display-local",
  preload: true,
});

const barlowSecondary = localFont({
  src: [
    { path: "./fonts/BarlowCondensed-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/BarlowCondensed-ExtraBold.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  preload: false,
});

const socialImage = "/og-image.png?v=20261030";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} — Engineering Showcase & Product Portfolio`,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: "/icon.png?v=20260902", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg?v=20260902", type: "image/svg+xml" },
      { url: "/favicon.ico?v=20260902", sizes: "any" },
    ],
    apple: [
      { url: "/apple-icon.png?v=20260902", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/favicon.ico?v=20260902"],
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: `${SITE_NAME} — Engineering Showcase & Product Portfolio`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: socialImage, width: 1200, height: 630, alt: `${SITE_NAME}: Engineering Showcase & Product Portfolio` }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Engineering Showcase & Product Portfolio`,
    description: SITE_DESCRIPTION,
    images: [socialImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${barlowHero.variable} ${barlowSecondary.className} ${geistSans.variable} ${jetbrainsMono.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var r=document.documentElement;var saved=localStorage.getItem("thinkai_theme");r.dataset.theme=saved==="light"?"light":"dark";var seen=Boolean(window.__taiPreloaderDone);var red=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;var bot=Boolean(navigator.webdriver)||/Chrome-Lighthouse|PTST|Headless/i.test(navigator.userAgent);var home=window.location.pathname==="/";r.dataset.preload=(home&&!seen&&!red&&!bot)?"active":"done";}catch(e){document.documentElement.dataset.preload="done";}})();`,
          }}
        />
      </head>
      <body>
        <div className="tai-grain-overlay" aria-hidden="true" />
        <LanguageProvider>
          <ThemeSweepOverlay />
          {children}
          <ComingSoonRedirect />
          <TaiAssistantWidget />
        </LanguageProvider>
      </body>
    </html>
  );
}
