import type { Metadata } from "next";
import "./globals.css";
import { FitScreen } from "@/components/fit";

export const metadata: Metadata = {
  title: "Clinora",
  description: "Clinora – Executive Hospital Intelligence Platform",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <FitScreen>{children}</FitScreen>
      </body>
    </html>
  );
}
