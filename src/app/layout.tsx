import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sawt — turn Arabic voice notes into polished posts",
  description:
    "Record a thought in Arabic, get Instagram, Threads, X, and LinkedIn posts back in your voice.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${arabic.variable}`}>
      <body className="min-h-full bg-bg text-ink antialiased">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            className:
              "!rounded-2xl !border !border-border !bg-card !text-ink !shadow-card",
          }}
        />
      </body>
    </html>
  );
}
