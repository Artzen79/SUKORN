import type { Metadata } from "next";
import { Trirong, Sarabun, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/shop/Header";
import { Providers } from "@/components/Providers";

const display = Trirong({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-display",
});
const body = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
});
const ticket = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-ticket",
});

export const metadata: Metadata = {
  title: "SUKORN NONMA · Charcoal Grill & Hotpot Delivery",
  description: "Sukorn Nonma — สั่งหมูกระทะและชาบูออนไลน์ จัดส่งถึงบ้าน",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${display.variable} ${body.variable} ${ticket.variable}`}>
      <body className="min-h-screen overflow-x-hidden bg-cream-100 font-body text-espresso-950 antialiased">
        <Providers>
          <Header />
          <main className="mx-auto max-w-[88rem] px-4 pb-8 pt-16 sm:px-6">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
