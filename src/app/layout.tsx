import type { Metadata, Viewport } from "next";
import { Newsreader } from "next/font/google";
import { Motion } from "@/components/motion";
import { PageTurner } from "@/components/page-turner";
import { Pwa } from "@/components/pwa";
import { APP_NAME } from "@/lib/config";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Um lugar para guardar o que você quer do próximo ano.",
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0b1430", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={newsreader.variable}>
      <body>
        <Pwa />
        <PageTurner />
        <Motion>{children}</Motion>
      </body>
    </html>
  );
}
