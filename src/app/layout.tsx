import type { Metadata } from "next";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import StoreGate from "@/components/ui/StoreGate";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cousins Olympics",
  description: "The backyard summer games scoreboard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${archivo.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <StoreGate>{children}</StoreGate>
      </body>
    </html>
  );
}
