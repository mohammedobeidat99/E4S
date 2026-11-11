import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Xmerg Conference — 1st Edition | Innovations Start Here",
  description:
    "The inaugural international scientific conference on Artificial Intelligence, Distributed Networks, Cyber-Physical Security, and CleanTech. December 15–17, 2027 • San Francisco, California, USA.",
  keywords: [
    "Xmerg",
    "Xmerg Conference",
    "Innovations Start Here",
    "Artificial Intelligence",
    "Autonomous Systems",
    "Distributed Networks",
    "Cyber Security",
    "CleanTech",
    "San Francisco USA",
    "California",
  ],
  authors: [{ name: "Xmerg Scientific Secretariat" }],
  openGraph: {
    title: "Xmerg Conference — 1st Edition | Innovations Start Here",
    description: "Converging Frontier Science & Sovereign Technologies. December 15–17, 2027, San Francisco, California, USA.",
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
    <html lang="en" className="dark" suppressHydrationWarning>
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
