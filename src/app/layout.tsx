import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { getSiteUrl } from "../lib/siteUrl";

const SITE_URL = getSiteUrl();

const TITLE = "WishlistGPT — Gift lists everyone can actually use";
const DESCRIPTION =
  "Make gift lists by chatting in ChatGPT — birthdays, holidays, Secret Santa, weddings. Send one link: anyone opens it, taps “I’ll get this”, and nobody buys the same thing twice.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · WishlistGPT" },
  description: DESCRIPTION,
  applicationName: "WishlistGPT",
  // Search engine ownership: Google Search Console (URL-prefix property) and Bing Webmaster Tools.
  verification: { google: "uDIdvZ8yNTdeT0PYe2YfvdH1yJ-OAEZuWAwNZRDBpfE", other: { "msvalidate.01": "DC9432068A4FFF3A2B138B259FF8661E" } },
  manifest: "/site.webmanifest",
  // og:image / twitter:image come from the app/opengraph-image.tsx file convention.
  openGraph: {
    type: "website",
    siteName: "WishlistGPT",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

// Set the theme class before first paint so `dark:` variants are correct on load
// (no flash of the wrong theme). Mirrors DarkModeToggle: stored choice wins, else system.
const themeInit = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
