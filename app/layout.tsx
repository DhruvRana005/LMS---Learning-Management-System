import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LMS Architectural Hub | Elite Engineering Tracks",
    template: "%s | LMS Architectural Hub"
  },
  description: "Master the technical depth of future-proof systems. Premium architecture tracks, live sessions, and expert mentoring.",
  keywords: ["Software Architecture", "LMS", "Engineering Tracks", "System Design", "Cloud Infrastructure"],
  authors: [{ name: "Architectrial Hub Team" }],
  creator: "Architectrial Hub",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://archhub.ebaaka.com",
    title: "LMS Architectural Hub | Elite Engineering Tracks",
    description: "Beyond coding—we curate the technical depth required to build scale.",
    siteName: "Architectural Hub",
  },
  twitter: {
    card: "summary_large_image",
    title: "LMS Architectural Hub | Master the Depth",
    description: "Premium architecture tracks and expert mentoring for engineers.",
    creator: "@archhub",
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

