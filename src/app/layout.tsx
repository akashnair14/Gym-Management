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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "GymFlow — Gym Management SaaS",
    template: "%s — GymFlow",
  },
  description: "Member billing, QR check-ins, and multi-branch scheduling.",
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "GymFlow",
    title: "GymFlow — Gym Management SaaS",
    description: "Member billing, QR check-ins, and multi-branch scheduling.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GymFlow — Gym Management SaaS",
    description: "Member billing, QR check-ins, and multi-branch scheduling.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); }); }`,
          }}
        />
      </body>
    </html>
  );
}
