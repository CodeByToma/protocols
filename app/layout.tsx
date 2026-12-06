import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Outfit, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "./components/explorer/theme";
import { AUTHOR } from "@/lib/signature";
import "./globals.css";

/* ─── CodeByToma · https://codebytoma.fr ─── */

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
  metadataBase: new URL(AUTHOR.project),
  title: "protocols | Voir comment Internet fonctionne",
  description:
    "Scène interactive : DNS, TCP, TLS, HTTP, WebSocket, QUIC… Paquets en vol, handshakes pas à pas.",
  authors: [{ name: AUTHOR.name, url: AUTHOR.site }],
  creator: AUTHOR.name,
  openGraph: {
    title: `protocols | ${AUTHOR.name}`,
    description:
      "Voir comment Internet fonctionne — protocoles animés, paquets en vol.",
    url: AUTHOR.project,
    siteName: AUTHOR.name,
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
        {/* Built by CodeByToma — https://codebytoma.fr */}
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
