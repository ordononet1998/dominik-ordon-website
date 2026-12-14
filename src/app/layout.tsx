import type { Metadata, Viewport } from "next";
import { Geist, Playfair_Display } from "next/font/google";

import { PwaRegister } from "@/components/pwa-register";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin", "latin-ext"],
});

const siteUrl = getSiteUrl();
const titleDefault = "OrdoNonet — combo jazzowe";
const description =
  "OrdoNonet — combo jazzowe Dominika Ordona. Dialog dętych, rytmu i wokalu. Płyta „Glass of Life” w 2027. Booking koncertów.";

export const viewport: Viewport = {
  themeColor: "#07090f",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: titleDefault,
    template: "%s · OrdoNonet",
  },
  description,
  keywords: [
    "OrdoNonet",
    "Dominik Ordon",
    "combo jazzowe",
    "jazz",
    "koncert",
    "booking",
    "Glass of Life",
    "dom kultury",
  ],
  authors: [{ name: "Dominik Ordon" }],
  creator: "OrdoNonet",
  publisher: "OrdoNonet",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: "website",
    locale: "pl_PL",
    alternateLocale: ["en_US"],
    url: siteUrl,
    siteName: "OrdoNonet",
    title: titleDefault,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: titleDefault,
    description,
  },
  applicationName: "OrdoNonet",
  appleWebApp: {
    capable: true,
    title: "OrdoNonet",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  category: "music",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      className={`${geistSans.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
