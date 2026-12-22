import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import { TestSiteBanner } from "@/components/test-site-banner";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-sans",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: { default: "ComCamp 38", template: "%s | ComCamp 38" },
  description: "เว็บไซต์รับสมัคร ComCamp 38",
  robots: { index: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="th"
      data-scroll-behavior="smooth"
      className={`${plexThai.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <TestSiteBanner />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
