import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Outfit, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "./components/explorer/theme";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://protocols.codebytoma.fr"),
  title: "protocols | Voir comment Internet fonctionne",
  description:
    "Scène interactive : DNS, TCP, TLS, HTTP, WebSocket, QUIC… Paquets en vol, handshakes pas à pas.",
  openGraph: {
    title: "protocols | CodeByToma",
    description:
      "Voir comment Internet fonctionne — protocoles animés, paquets en vol.",
    url: "https://protocols.codebytoma.fr",
    siteName: "CodeByToma",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${outfit.variable} ${fraunces.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--ink)]">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
