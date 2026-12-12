import type { Metadata, Viewport } from "next";
import { Geist, Playfair_Display } from "next/font/google";

import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin", "latin-ext"],
});

export const viewport: Viewport = {
  themeColor: "#07090f",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "OrdoNonet — combo jazzowe",
    template: "%s · OrdoNonet",
  },
  description:
    "OrdoNonet — combo jazzowe Dominika Ordona. Dialog dętych, rytmu i wokalu. Płyta „Glass of Life” w 2027.",
  robots: {
    index: false,
    follow: false,
  },
  applicationName: "OrdoNonet",
  appleWebApp: {
    capable: true,
    title: "OrdoNonet",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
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
