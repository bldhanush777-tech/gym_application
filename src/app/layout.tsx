import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { AppShell } from "@/components/layout/AppShell";
import { PwaInstallBanner } from "@/components/pwa/PwaInstallBanner";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Muscle Repair | Precision Gym Operations & Membership OS",
    template: "%s | Muscle Repair OS",
  },
  description:
    "Production-grade gym operations platform featuring real-time membership tracking, trainer & facility staff payroll, automated 7-day expiry alerts, and a member self-service portal.",
  keywords: [
    "gym management software",
    "fitness club operations",
    "membership renewal tracker",
    "personal trainer roster",
    "Muscle Repair",
  ],
  authors: [{ name: "Muscle Repair Operations" }],
  creator: "Muscle Repair",
  applicationName: "Muscle Repair OS",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "Muscle Repair Gym OS",
    title: "Muscle Repair | Precision Gym Operations & Membership OS",
    description:
      "End-to-end gym operations, personnel payroll, automated 7-day expiry reminders, and member portal.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Muscle Repair Gym OS" }],
  },
  twitter: {
    card: "summary",
    title: "Muscle Repair | Precision Gym Operations OS",
    description:
      "Manage gym memberships, trainers, facility staff, and automated 7-day expiry alerts.",
    images: ["/icon-512.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Muscle Repair",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#090B0E",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-carbon-950 text-carbon-100 min-h-screen">
        <AppProvider>
          <AppShell>{children}</AppShell>
          <PwaInstallBanner />
        </AppProvider>
      </body>
    </html>
  );
}
