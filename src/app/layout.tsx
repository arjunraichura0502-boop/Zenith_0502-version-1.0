import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { ZenithProvider } from "@/components/providers/zenith-provider";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "ZENITH | Learn More. Think Bigger.",
  description:
    "ZENITH is a global ecosystem for learning, creating, discovering opportunities and turning ideas into meaningful achievements.",
  openGraph: {
    title: "ZENITH | Learn More. Think Bigger.",
    description:
      "ZENITH is a global ecosystem for learning, creating, discovering opportunities and turning ideas into meaningful achievements.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="ivory"
      data-motion="full"
      className={`${manrope.variable} ${cormorant.variable} ${cinzel.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans">
        <ZenithProvider>{children}</ZenithProvider>
      </body>
    </html>
  );
}
