import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snapzera — Photography, Reimagined",
  description:
    "Snapzera connects you with talented photographers for weddings, brands, portraits, and more. Join our early access list and be the first to experience a new era of photography bookings.",
  keywords: [
    "photography",
    "photographer booking",
    "wedding photographer",
    "portrait photographer",
    "snapzera",
    "photography platform",
    "book photographer online",
  ],
  authors: [{ name: "Snapzera" }],
  creator: "Snapzera",
  metadataBase: new URL("https://snapzera.com"),
  openGraph: {
    title: "Snapzera — Photography, Reimagined",
    description:
      "Discover, connect with, and book photographers. A platform built for creatives, by creatives.",
    url: "https://snapzera.com",
    siteName: "Snapzera",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Snapzera — Photography, Reimagined",
    description:
      "Discover, connect with, and book photographers. Join the early access list.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
