import type { Metadata } from "next";
import "./globals.css";
import { ZenithProvider } from "@/components/providers/zenith-provider";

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
      suppressHydrationWarning
    >
      <body className="font-sans">
        <ZenithProvider>{children}</ZenithProvider>
      </body>
    </html>
  );
}
