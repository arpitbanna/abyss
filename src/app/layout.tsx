import type { Metadata } from "next";
import { Inter, Silkscreen, Space_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  variable: "--font-pixel",
  weight: ["400", "700"],
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-mono-retro",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "NST Events — Campus Event Platform | ADYPU Pune",
  description:
    "The unified campus event platform for every club, hackathon, workshop, coding sprint, and campus experience at Newton School of Technology, ADYPU Pune.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${silkscreen.variable} ${spaceMono.variable}`}
    >
      <body className="font-sans antialiased bg-[#061436] text-[#f5f4e6] overflow-x-hidden selection:bg-[#b5ec6e] selection:text-[#071a3e]">
        {children}
      </body>
    </html>
  );
}
