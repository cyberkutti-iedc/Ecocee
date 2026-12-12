import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  metadataBase: new URL("https://kode.ecocee.in"),
  applicationName: "Kode",
  publisher: "Ecocee",
  keywords: null,
  appleWebApp: {
    title: "Kode",
    statusBarStyle: "default",
  },
  openGraph: {
    siteName: "Kode",
    type: "website",
    images: [
      {
        url: "https://kode.ecocee.in/og-banner.webp",
        width: 1200,
        height: 630,
        alt: "Kode Programming Language",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://kode.ecocee.in/og-banner.webp"],
  },
};

export default function KodeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}

