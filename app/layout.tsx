import type { Metadata } from "next";
import { JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${syne.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
