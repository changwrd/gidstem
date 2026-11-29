import type { Metadata } from "next";
import "./globals.css";
import { NetworkProvider } from "@/lib/NetworkContext";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Gidstem — Streaming Payroll",
  description: "Streaming payroll with a portable payslip record on QIE.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <NetworkProvider>
          <Header />
          <main className="max-w-5xl mx-auto p-6">{children}</main>
        </NetworkProvider>
      </body>
    </html>
  );
}
