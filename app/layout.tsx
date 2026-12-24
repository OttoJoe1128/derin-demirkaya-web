import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import CustomCursor from "../components/CustomCursor";
import Providers from "../components/Providers";

const garet = localFont({
  src: [
    {
      path: "../public/fonts/Garet-Book.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Garet-Heavy.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-garet",
  display: "swap",
});

const providenceSans = localFont({
  src: [
    {
      path: "../public/fonts/providence-sans.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/providence-sans.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-providence",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Brutal Studio",
  description: "Sanatçı portföyü · Artist portfolio",
  robots: process.env.NEXT_PUBLIC_STUDIO_LIVE === "1" ? undefined : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${garet.variable} ${providenceSans.variable}`}>
      <body
        className="font-sans min-h-screen bg-black text-neutral-200 overflow-x-hidden md:cursor-none antialiased"
        suppressHydrationWarning
      >
        <Providers>
          <CustomCursor />
          {children}
        </Providers>
      </body>
    </html>
  );
}
