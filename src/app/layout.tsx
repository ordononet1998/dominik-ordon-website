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
    default: "Old Jazz Orchestra — wizytówka koncertowa",
    template: "%s · Old Jazz Orchestra",
  },
  description:
    "Old Jazz Orchestra gra energetyczny jazz lat 20. i 30. Wizytówka koncertowa zespołu z Trójmiasta.",
  robots: {
    index: false,
    follow: false,
  },
  applicationName: "Old Jazz Orchestra",
  appleWebApp: {
    capable: true,
    title: "Old Jazz Orchestra",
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
