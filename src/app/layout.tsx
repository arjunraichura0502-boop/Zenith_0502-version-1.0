import type { Metadata } from "next";
import { Archivo, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ZenithProvider } from "@/components/providers/zenith-provider";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter-tight",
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
      className={`${archivo.variable} ${interTight.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans">
        <ZenithProvider>{children}</ZenithProvider>
      </body>
    </html>
  );
}
