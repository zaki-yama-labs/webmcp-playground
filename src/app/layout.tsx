import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WebMCP Todo Playground",
  description:
    "A minimal Next.js Todo app that registers WebMCP tools via both the Imperative and Declarative APIs.",
};

const originTrialToken = process.env.NEXT_PUBLIC_ORIGIN_TRIAL_TOKEN;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {originTrialToken && (
          <meta httpEquiv="origin-trial" content={originTrialToken} />
        )}
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
