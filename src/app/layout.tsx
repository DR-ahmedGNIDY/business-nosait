import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { getLocale } from "@/lib/i18n-server";
import { isRTL } from "@/lib/i18n";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Nosait Business — Manage Clients • Projects • Contracts",
    template: "%s | Nosait Business",
  },
  description:
    "Business management platform for web agencies, software companies and freelancers. Clients, projects, subscriptions, contracts, expenses and reports.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://business.nosait.com"),
  openGraph: { title: "Nosait Business", type: "website" },
  applicationName: "Nosait Business",
  appleWebApp: { capable: true, title: "Nosait", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

/**
 * `viewportFit: "cover"` lets the app paint into the notch / home-indicator
 * area; every fixed chrome element then pads itself with the `safe-*` spacing
 * utilities so nothing ends up under the system UI.
 *
 * Zoom is deliberately left enabled — disabling it is an accessibility
 * regression and iOS Safari ignores it anyway. The iOS focus-zoom is instead
 * prevented by giving every control a >=16px font size (see ui/input.tsx).
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b111e" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"} suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <Providers initialLocale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
