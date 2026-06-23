import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AgentProvider } from "@/lib/agent-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Maya — Kapruka Shopping Assistant",
  description:
    "Your friendly AI shopping assistant for Kapruka — find products, get delivery quotes, and checkout in minutes.",
  openGraph: {
    title: "Maya — Kapruka Shopping Assistant",
    description:
      "Chat with Maya to find and order products from Kapruka, Sri Lanka's largest e-commerce platform.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full">
        <AgentProvider>{children}</AgentProvider>
      </body>
    </html>
  );
}
