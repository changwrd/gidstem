import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { NetworkProvider } from "@/lib/NetworkContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "Gidstem — Streaming Payroll on QIE Mainnet",
  description:
    "Streaming payroll with a portable, verifiable payslip record. Built on QIE Mainnet with QIE Wallet, QUSDC, and QIE ID.",
  icons: {
    icon: "/brand/logo.png",
    apple: "/brand/logo.png",
  },
  openGraph: {
    title: "Gidstem — Streaming Payroll on QIE Mainnet",
    description:
      "Streaming payroll with a portable, verifiable payslip record.",
    images: ["/brand/logo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <NetworkProvider>
          <ToastProvider>
            <Header />
            <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>
            <Footer />
          </ToastProvider>
        </NetworkProvider>
      </body>
    </html>
  );
}
