import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Secret · Partagez un secret qui s’autodétruit",
  description:
    "Chiffré dans votre navigateur, lisible une seule fois, puis effacé pour toujours.",
  applicationName: "Secret",
  appleWebApp: {
    capable: true,
    title: "Secret",
    statusBarStyle: "black",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#07080c",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-coffre flex min-h-full flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
