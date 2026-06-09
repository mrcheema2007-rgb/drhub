import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--display-font"
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--body-font"
});

export const metadata: Metadata = {
  title: "Doctor Hub",
  description: "Secure healthcare consultation and patient history management platform."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
