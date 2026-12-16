import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://takemyspot.lol"),
  title: "takemyspot.lol — Featured digital leaderboard placement for products & profiles.",
  description: "Claim #1 on the premier competitive showcase leaderboard. Featured placement starting at $1.",
  openGraph: {
    title: "takemyspot.lol",
    description: "No ads, no API keys, no revenue sharing. Boost your project visibility to claim top position.",
    url: "https://takemyspot.lol",
    siteName: "takemyspot.lol",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "takemyspot.lol - Premium Competitive Leaderboard",
        type: "image/webp",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "takemyspot.lol",
    description: "No ads, no API keys, no revenue sharing. Boost your project visibility to claim top position.",
    images: ["/og-image.webp"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`light-mode ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
