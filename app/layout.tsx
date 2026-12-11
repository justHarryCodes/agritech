import type { Metadata } from "next";
import { Anton } from "next/font/google";
import "./globals.css";

const display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Agritech",
  description: "Where Buyers meet farmers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${display.variable} bg-[#EDE383] antialiased`}>
        {children}
      </body>
    </html>
  );
}
