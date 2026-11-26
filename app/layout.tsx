import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Kalam,
  Onest,
} from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/data/site";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});
const kalam = Kalam({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-kalam",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name}: ${site.tagline}`,
  description: site.tagline,
};

export const viewport: Viewport = {
  themeColor: "#0a161b",
  width: "device-width",
  initialScale: 1,
};

const neveraFont = localFont({
  src: [
    {
      path: "./fonts/Nevera-Regular.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-nevera",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${onest.variable} ${bricolage.variable} ${jetbrains.variable} ${kalam.variable} ${neveraFont.variable}`}
    >
      <head>
        <link rel="preload" as="image" href={site.wallpaper} />
        <link rel="preload" as="image" href={site.avatar} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
