import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Roboto_Slab } from "next/font/google";
import type { ReactNode } from "react";
import { AmbientShards } from "@/components/AmbientShards";
import { JsonLd } from "@/components/JsonLd";
import { MotionProvider } from "@/components/MotionProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE } from "@/lib/site";
import "./globals.css";

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  variable: "--font-roboto-slab",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.siteUrl),
  title: {
    default: `${SITE.displayName} | Software Developer & Voice Actor`,
    template: `%s | ${SITE.displayName}`,
  },
  description:
    "Portfolio of Amartya Bhaskar, a software developer and voice actor building computer vision tools, AI agents, and web applications.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: `${SITE.displayName} Portfolio`,
    title: `${SITE.displayName} | Software Developer & Voice Actor`,
    description:
      "Explore Amartya Bhaskar's software projects, computer vision tools, AI agents, and stage work.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.displayName} | Software Developer & Voice Actor`,
    description:
      "Software projects, computer vision tools, AI agents, and stage work by Amartya Bhaskar.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${robotoSlab.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-svh antialiased">
        <JsonLd />
        <AmbientShards />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-brass focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-canvas"
        >
          Skip to main content
        </a>

        <div className="relative z-10 flex min-h-svh flex-col">
          <MotionProvider>
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </MotionProvider>
        </div>
      </body>
    </html>
  );
}
