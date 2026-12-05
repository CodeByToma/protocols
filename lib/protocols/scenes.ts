import type { ProtocolStep, SceneCallout } from "./types";

/**
 * Story told on the diagram itself (speech / browser chrome above a node).
 * Keyed by step id so the catalog narratives stay short.
 */
const SCENES: Record<string, SceneCallout[]> = {
  // ── HTTP ────────────────────────────────────────────────────────────
  "http-1": [
    {
      at: "client",
      variant: "browser",
      text: "Tu tapes une adresse",
      detail: "http://www.example.com",
      side: "above",
    },
  ],
  "http-2": [
    {
      at: "client",
      text: "Demande l’IP du nom",
      detail: "Query A www.example.com",
      side: "above",
    },
    {
      at: "dns",
      text: "Répond avec l’adresse",
      detail: "A → 203.0.113.10",
      side: "right",
    },
  ],
  "http-3": [
    {
      at: "client",
      text: "Ouvre une connexion TCP",
      detail: "SYN → port 80",
      side: "above",
    },
    {
      at: "server",
      text: "Accepte + accuse",
      detail: "SYN-ACK puis ACK",
      side: "above",
    },
  ],
  "http-4": [
    {
      at: "client",
      text: "Envoie la requête",
      detail: "GET / HTTP/1.1",
      side: "above",
    },
    {
      at: "server",
      text: "Renvoie la page",
      detail: "200 OK · text/html",
      side: "above",
    },
  ],
  "http-5": [
    {
      at: "client",
      variant: "browser",
      text: "La page s’affiche",
      detail: "www.example.com",
      side: "above",
    },
  ],

  // ── HTTPS ───────────────────────────────────────────────────────────
  "https-1": [
    {
      at: "client",
      variant: "browser",
      text: "Tu tapes une adresse sécurisée",
      detail: "https://www.example.com",
      side: "above",
    },
  ],
  "https-2": [
    {
      at: "client",
      text: "Même lookup DNS",
      detail: "hors chiffrement",
      side: "above",
    },
    {
      at: "dns",
      text: "Répond en clair",
      detail: "A → 203.0.113.10",
      side: "right",
    },
  ],
  "https-3": [
    {
      at: "client",
      text: "TCP vers le port 443",
      detail: "SYN → SYN-ACK → ACK",
      side: "above",
    },
  ],
  "https-4": [
    {
      at: "client",
      text: "Propose le chiffrement",
      detail: "ClientHello (TLS 1.3)",
      side: "above",
    },
    {
      at: "server",
      text: "Certificat + Finished",
      detail: "identité prouvée",
      side: "above",
    },
  ],
  "https-5": [
    {
      at: "client",
      text: "GET chiffré",
      detail: "Application Data",
      side: "above",
    },
    {
      at: "server",
      text: "Réponse chiffrée",
      detail: "200 OK (invisible)",
      side: "above",
    },
  ],
  "https-6": [
    {
      at: "client",
      variant: "browser",
      text: "Cadenas affiché",
      detail: "https://www.example.com",
      side: "above",
    },
  ],

  // ── DNS ─────────────────────────────────────────────────────────────
  "dns-1": [
    {
      at: "client",
      text: "Quelle IP pour ce nom ?",
      detail: "www.example.com",
      side: "above",
    },
    {
      at: "dns",
      text: "Le résolveur prend le relais",
      side: "right",
    },
  ],
  "dns-2": [
    {
      at: "dns",
      text: "Interroge la racine",
      detail: "« Qui gère .com ? »",
      side: "right",
    },
    {
      at: "internet",
      text: "Referral NS .com",
      side: "below",
    },
  ],
  "dns-3": [
    {
      at: "dns",
      text: "Interroge le TLD .com",
      detail: "« Qui gère example.com ? »",
      side: "right",
    },
  ],
  "dns-4": [
    {
      at: "dns",
      text: "Demande à l’autoritaire",
      detail: "Query A",
      side: "right",
    },
    {
      at: "server",
      text: "Réponse finale",
      detail: "A 203.0.113.10 TTL=300",
      side: "above",
    },
  ],
  "dns-5": [
    {
      at: "dns",
      text: "Renvoie au client",
      detail: "+ met en cache",
      side: "right",
    },
    {
      at: "client",
      text: "IP reçue",
      detail: "203.0.113.10",
      side: "above",
    },
  ],

  // ── TCP ─────────────────────────────────────────────────────────────
  "tcp-1": [
    {
      at: "client",
      text: "Demande d’ouverture",
      detail: "[SYN] Seq=0",
      side: "above",
    },
    {
      at: "server",
      text: "Accepte",
      detail: "[SYN, ACK]",
      side: "above",
    },
  ],
  "tcp-2": [
    {
      at: "client",
      text: "Envoie des octets numérotés",
      detail: "Seq=1 Len=1460",
      side: "above",
    },
    {
      at: "server",
      text: "Confirme la réception",
      detail: "Ack=1461",
      side: "above",
    },
  ],
  "tcp-3": [
    {
      at: "internet",
      text: "Un segment disparaît",
      detail: "Seq=1461 perdu",
      side: "below",
    },
    {
      at: "server",
      text: "Dup ACK + SACK",
      detail: "signale le trou",
      side: "above",
    },
  ],
  "tcp-4": [
    {
      at: "client",
      text: "Renvoie seulement le manquant",
      detail: "Retransmit Seq=1461",
      side: "above",
    },
    {
      at: "server",
      text: "Tout est rattrapé",
      detail: "Ack=5841",
      side: "above",
    },
  ],
  "tcp-5": [
    {
      at: "client",
      text: "Ferme son sens",
      detail: "[FIN, ACK]",
      side: "above",
    },
    {
      at: "server",
      text: "Ferme l’autre sens",
      detail: "[FIN, ACK]",
      side: "above",
    },
  ],

  // ── WebSocket ───────────────────────────────────────────────────────
  "ws-1": [
    {
      at: "client",
      text: "Ouvre TCP vers le port 80",
      detail: "ws://…",
      side: "above",
    },
  ],
  "ws-2": [
    {
      at: "client",
      variant: "browser",
      text: "Demande l’upgrade",
      detail: "GET /chat Upgrade: websocket",
      side: "above",
    },
  ],
  "ws-3": [
    {
      at: "server",
      text: "Accepte le basculement",
      detail: "101 Switching Protocols",
      side: "above",
    },
  ],
  "ws-4": [
    {
      at: "client",
      text: "Message texte",
      detail: '{"type":"join"}',
      side: "above",
    },
    {
      at: "server",
      text: "Répond en live",
      detail: '{"type":"welcome"}',
      side: "above",
    },
  ],
  "ws-5": [
    {
      at: "client",
      text: "Ping",
      side: "above",
    },
    {
      at: "server",
      text: "Pong",
      side: "above",
    },
  ],
  "ws-6": [
    {
      at: "client",
      text: "Close 1000",
      side: "above",
    },
    {
      at: "server",
      text: "Close 1000",
      side: "above",
    },
  ],

  // ── QUIC ────────────────────────────────────────────────────────────
  "q-1": [
    {
      at: "client",
      variant: "browser",
      text: "Le navigateur choisit HTTP/3",
      detail: "souvenir Alt-Svc",
      side: "above",
    },
  ],
  "q-2": [
    {
      at: "client",
      text: "Premier paquet UDP",
      detail: "Initial · ClientHello",
      side: "above",
    },
  ],
  "q-3": [
    {
      at: "server",
      text: "ServerHello + certificat",
      detail: "dans QUIC",
      side: "above",
    },
  ],
  "q-4": [
    {
      at: "client",
      text: "Finished puis GET",
      detail: "HEADERS :method=GET",
      side: "above",
    },
  ],
  "q-5": [
    {
      at: "server",
      text: "Réponse HTTP/3",
      detail: ":status=200 + DATA",
      side: "above",
    },
  ],
  "q-6": [
    {
      at: "client",
      text: "Change de réseau",
      detail: "même Connection ID",
      side: "above",
    },
    {
      at: "router",
      text: "Nouvelle IP publique",
      side: "below",
    },
  ],

  // ── TLS ─────────────────────────────────────────────────────────────
  "tls-1": [
    {
      at: "client",
      text: "Annonce ses suites crypto",
      detail: "ClientHello",
      side: "above",
    },
  ],
  "tls-2": [
    {
      at: "server",
      text: "Choisit la suite",
      detail: "ServerHello",
      side: "above",
    },
  ],
  "tls-3": [
    {
      at: "server",
      text: "Prouve son identité",
      detail: "Certificate + CertVerify",
      side: "above",
    },
  ],
  "tls-4": [
    {
      at: "server",
      text: "Finished serveur",
      side: "above",
    },
    {
      at: "client",
      text: "Finished client",
      side: "above",
    },
  ],
  "tls-5": [
    {
      at: "client",
      text: "Données chiffrées",
      detail: "Application Data",
      side: "above",
    },
  ],
  "tls-6": [
    {
      at: "client",
      text: "close_notify",
      side: "above",
    },
    {
      at: "server",
      text: "close_notify",
      side: "above",
    },
  ],

  // ── UDP ─────────────────────────────────────────────────────────────
  "u-1": [
    {
      at: "client",
      text: "Envoie tout de suite",
      detail: "pas de handshake",
      side: "above",
    },
  ],
  "u-2": [
    {
      at: "client",
      text: "Datagrammes indépendants",
      detail: "~1 toutes les 20 ms",
      side: "above",
    },
  ],
  "u-3": [
    {
      at: "internet",
      text: "Paquet perdu",
      detail: "UDP ne renvoie pas",
      side: "below",
    },
  ],
  "u-4": [
    {
      at: "server",
      text: "Sa propre voix revient",
      detail: "Reply datagram",
      side: "above",
    },
  ],
  "u-5": [
    {
      at: "client",
      text: "L’appli décide de la fiabilité",
      side: "above",
    },
  ],

  // ── HTTP/2 ──────────────────────────────────────────────────────────
  "h2-1": [
    {
      at: "client",
      text: "Préface HTTP/2",
      detail: "SETTINGS",
      side: "above",
    },
  ],
  "h2-2": [
    {
      at: "client",
      text: "Plusieurs requêtes à la fois",
      detail: "stream 1 + stream 3",
      side: "above",
    },
    {
      at: "server",
      text: "Réponses entrelacées",
      detail: "HEADERS + DATA",
      side: "above",
    },
  ],
  "h2-3": [
    {
      at: "client",
      text: "En-têtes compressés",
      detail: "HPACK (index)",
      side: "above",
    },
  ],

  // ── MQTT ────────────────────────────────────────────────────────────
  "m-1": [
    {
      at: "client",
      text: "Le capteur se présente",
      detail: "CONNECT sensor-01",
      side: "above",
    },
    {
      at: "broker",
      text: "Session acceptée",
      detail: "CONNACK rc=0",
      side: "above",
    },
  ],
  "m-2": [
    {
      at: "client",
      text: "Publie une température",
      detail: "home/living/temp = 21.4",
      side: "above",
    },
  ],
  "m-3": [
    {
      at: "client",
      text: "Alarme QoS 1",
      detail: "PUBLISH alarm/smoke",
      side: "above",
    },
    {
      at: "broker",
      text: "Confirme la réception",
      detail: "PUBACK id=7",
      side: "above",
    },
  ],

  // ── SSE ─────────────────────────────────────────────────────────────
  "s-1": [
    {
      at: "client",
      variant: "browser",
      text: "Ouvre un flux d’événements",
      detail: "GET /events Accept: text/event-stream",
      side: "above",
    },
    {
      at: "server",
      text: "Garde la réponse ouverte",
      detail: "200 text/event-stream",
      side: "above",
    },
  ],
  "s-2": [
    {
      at: "server",
      text: "Pousse des événements",
      detail: 'id: 1 · data: {"tick":1}',
      side: "above",
    },
    {
      at: "client",
      text: "Reçoit sans poller",
      side: "above",
    },
  ],
  "s-3": [
    {
      at: "client",
      text: "Se reconnecte",
      detail: "Last-Event-ID: 2",
      side: "above",
    },
  ],

  // ── gRPC ────────────────────────────────────────────────────────────
  "g-1": [
    {
      at: "client",
      text: "Appelle une méthode RPC",
      detail: ":path=/user.User/GetUser",
      side: "above",
    },
  ],
  "g-2": [
    {
      at: "server",
      text: "Répond + trailers",
      detail: "grpc-status: 0",
      side: "above",
    },
  ],
  "g-3": [
    {
      at: "server",
      text: "Erreur métier",
      detail: "grpc-status: 5 NOT_FOUND",
      side: "above",
    },
  ],
};

export function sceneForStep(step: ProtocolStep): SceneCallout[] {
  return step.scene ?? SCENES[step.id] ?? [];
}
