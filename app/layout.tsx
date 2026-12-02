import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import "./globals.css";
import { FitScreen } from "@/components/fit";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Clinora",
  description: "Clinora – Executive Hospital Intelligence Platform",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${urbanist.variable} antialiased`}>
        <FitScreen>{children}</FitScreen>
      </body>
    </html>
  );
}
