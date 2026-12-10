import type { Metadata, Viewport } from "next";
import { Archivo, Big_Shoulders } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });
// Next has no metrics for Big Shoulders, so skip its auto fallback (that's the warning) and name one ourselves.
const shoulders = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-shoulders",
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Aliya ki Party",
  description: "A lucky draw for friends and office. One link, one scratch.",
};

export const viewport: Viewport = { themeColor: "#1a1840" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${shoulders.variable} antialiased`}>
      <body className="font-sans">
        <main className="mx-auto max-w-md px-4 pt-7 pb-16">{children}</main>
      </body>
    </html>
  );
}
