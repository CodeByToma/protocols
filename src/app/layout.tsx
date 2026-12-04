import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  metadataBase: new URL("https://protocols.codebytoma.fr"),
  title: "protocols | CodeByToma",
  description:
    "Projet open source CodeByToma : protocols, hébergé sur protocols.codebytoma.fr.",
  openGraph: {
    title: "protocols | CodeByToma",
    description:
      "Projet open source CodeByToma : protocols, hébergé sur protocols.codebytoma.fr.",
    url: "https://protocols.codebytoma.fr",
    siteName: "CodeByToma",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
