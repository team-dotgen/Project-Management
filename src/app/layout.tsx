import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pulse - Startup Management Hub",
  description: "Lightweight project management, ticketing, and runway visualizer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex bg-[#09090b] text-[#f4f4f5] overflow-hidden">
        <Sidebar />
        <main className="flex-1 h-screen overflow-y-auto bg-[#09090b] flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
