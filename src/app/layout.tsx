import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0f19" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export const metadata: Metadata = {
  title: "E4S International Conference 2027 — Ideas • Innovation • Impact",
  description:
    "Energy, Engineering, and Environment for Sustainability. June 15–16, 2027 • Hosted by North Carolina A&T State University, Greensboro, NC, USA.",
  keywords: [
    "E4S",
    "E4S Conference 2027",
    "Energy Engineering Environment Sustainability",
    "North Carolina A&T State University",
    "Ideas Innovation Impact",
    "Renewable Energy",
    "CleanTech",
    "Sustainable Engineering",
    "Climate Change",
    "Green Infrastructure",
  ],
  authors: [{ name: "E4S Scientific Secretariat & Organizing Committee" }],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "E4S International Conference 2027 — Ideas • Innovation • Impact",
    description:
      "Energy, Engineering, and Environment for Sustainability. June 15–16, 2027 • North Carolina A&T State University.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" className="dark" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased selection:bg-brand-lime selection:text-ink-void transition-colors duration-200">
        <AppProviders>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
