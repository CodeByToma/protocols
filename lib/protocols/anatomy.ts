import { expandRoute } from "./routing";
import type {
  NetworkNode,
  NodeId,
  PacketEvent,
  ProtocolDefinition,
} from "./types";

export type Visibility = "clair" | "partiel" | "chiffré";
export type Direction = "aller" | "retour";
export type TransportName = "TCP" | "UDP";

export interface AnatomyField {
  label: string;
  value: string;
}

export interface AnatomyLayer {
  id: "app" | "transport" | "ip";
  osi: 3 | 4 | 7;
  name: string;
  fields: AnatomyField[];
  note?: string;
}

export interface Endpoint {
  id: NodeId;
  label: string;
  address: string;
}

export interface PacketAnatomy {
  direction: Direction;
  sender: Endpoint;
  receiver: Endpoint;
  path: Endpoint[];
  meaning: string;
  /** Rule that produced `meaning` — "fallback" means no specific rule matched. */
  rule: string;
  layers: AnatomyLayer[];
  visibility: Visibility;
  visibilityNote: string;
}

/** Documentation range (RFC 5737) used as the home router's public address. */
export const PUBLIC_NAT_IP = "198.51.100.7";

const SERVER_PORT: Record<string, number> = {
  http: 80,
  websocket: 80,
  sse: 80,
  tcp: 80,
  https: 443,
  tls: 443,
  http2: 443,
  grpc: 443,
  quic: 443,
  mqtt: 1883,
  dns: 53,
  udp: 5004,
};

const CLIENT_PORT: Record<string, number> = { https: 49152 };
const DEFAULT_CLIENT_PORT = 52344;
const RESOLVER_PORT = 40123;

/** Protocols whose application payload rides inside TLS (or QUIC crypto). */
const ENCRYPTED_PROTOCOLS = new Set(["https", "tls", "http2", "grpc", "quic"]);

const IPV4 = /\b\d{1,3}(?:\.\d{1,3}){3}\b/;

function nodeLabel(nodes: NetworkNode[], id: NodeId): string {
  return nodes.find((n) => n.id === id)?.label ?? id;
}

function nodeAddress(
  nodes: NetworkNode[],
  id: NodeId,
  protocolId: string,
): string {
  const node = nodes.find((n) => n.id === id);
  if (!node) return id;
  if (id === "internet") {
    return protocolId === "dns" ? "serveurs racine / TLD" : "routeurs Internet";
  }
  const ip = node.subtitle.match(IPV4)?.[0];
  return ip ?? node.subtitle.split(":")[0];
}

function endpoint(nodes: NetworkNode[], id: NodeId, protocolId: string): Endpoint {
  return { id, label: nodeLabel(nodes, id), address: nodeAddress(nodes, id, protocolId) };
}

function transportOf(packet: PacketEvent, protocolId: string): TransportName {
  if (packet.kind === "dns" || packet.kind === "udp" || packet.kind === "quic") {
    return "UDP";
  }
  if (protocolId === "quic" || protocolId === "udp") return "UDP";
  return "TCP";
}

/** Requests flow away from the client (or from the resolver toward upstream servers). */
export function packetDirection(packet: PacketEvent): Direction {
  if (packet.from === "client") return "aller";
  if (packet.to === "client") return "retour";
  return packet.from === "dns" ? "aller" : "retour";
}

function resolvePorts(
  packet: PacketEvent,
  protocolId: string,
  transport: TransportName,
): { src: number; dst: number } {
  const explicit = packet.info.match(/(\d{2,5})\s*→\s*(\d{2,5})/);
  if (explicit) return { src: Number(explicit[1]), dst: Number(explicit[2]) };

  const serverPort =
    transport === "UDP" && packet.kind === "dns" ? 53 : (SERVER_PORT[protocolId] ?? 80);
  const resolverHop = packet.from !== "client" && packet.to !== "client";
  const clientPort = resolverHop
    ? RESOLVER_PORT
    : (CLIENT_PORT[protocolId] ?? DEFAULT_CLIENT_PORT);

  return packetDirection(packet) === "aller"
    ? { src: clientPort, dst: serverPort }
    : { src: serverPort, dst: clientPort };
}

export function parseTcpFlags(info: string, kind: PacketEvent["kind"]): string[] {
  const bracket = info.match(/\[([A-Z, ]+)\]/);
  if (bracket) return bracket[1].split(",").map((f) => f.trim()).filter(Boolean);
  if (kind === "ack" || /Dup ACK/.test(info)) return ["ACK"];
  return ["PSH", "ACK"];
}

function numberField(info: string, key: string): string | null {
  return info.match(new RegExp(`${key}=([\\d-]+)`))?.[1] ?? null;
}

interface RuleContext {
  protocolId: string;
  previous?: PacketEvent;
}

interface Rule {
  id: string;
  test: (p: PacketEvent, ctx: RuleContext) => boolean;
  text: (p: PacketEvent, names: { sender: string; receiver: string }) => string;
}

/** Handshake, ACK and FIN segments: TCP headers only, no application payload. */
export function isTcpControl(packet: PacketEvent): boolean {
  return packet.protocol === "TCP" && packet.kind !== "data";
}

const has = (re: RegExp) => (p: PacketEvent) => re.test(p.info);
const isBareAck = (p: PacketEvent) => /\[ACK\]$/.test(p.info);

/** Ordered: the first matching rule wins, so specific cases come before generic ones. */
const RULES: Rule[] = [
  {
    id: "tcp-handshake-ack",
    test: (p, { previous }) => isBareAck(p) && /\[SYN, ACK\]/.test(previous?.info ?? ""),
    text: () =>
      "Dernier temps du handshake : le client accuse réception du SYN-ACK, la connexion est établie.",
  },
  {
    id: "tcp-close-ack",
    test: (p, { previous }) => isBareAck(p) && /FIN/.test(previous?.info ?? ""),
    text: () => "Accuse réception du dernier FIN : la connexion est fermée des deux côtés.",
  },
  {
    id: "tcp-dupack",
    test: has(/Dup ACK/),
    text: (p) =>
      `Le récepteur ré-accuse l’octet ${numberField(p.info, "Ack") ?? "attendu"} : il signale un trou. Le bloc SACK liste ce qu’il a quand même reçu.`,
  },
  {
    id: "tcp-retransmit",
    test: has(/Retransmit/),
    text: () =>
      "Renvoi du seul segment manquant, sans attendre l’expiration du timer (fast retransmit).",
  },
  {
    id: "quic-initial",
    test: (p, { protocolId }) => protocolId === "quic" && /Initial: Client Hello/.test(p.info),
    text: () =>
      "Premier paquet QUIC : il transporte directement le ClientHello TLS. Pas de handshake TCP séparé.",
  },
  {
    id: "quic-migration",
    test: has(/migration/i),
    text: () =>
      "Le client a changé de réseau (nouvelle IP). La connexion survit grâce au Connection ID.",
  },
  {
    id: "tls-server-flight",
    test: has(/Server ?Hello.*Cert/),
    text: () =>
      "Un seul vol serveur : choix crypto, certificat, preuve de possession de la clé privée (CertificateVerify) et Finished.",
  },
  {
    id: "tls-client-hello",
    test: has(/Client Hello/),
    text: () =>
      "Le client annonce ses versions TLS, ses suites crypto, le nom visé (SNI) et sa part d’échange de clés.",
  },
  {
    id: "tls-server-hello",
    test: has(/Server ?Hello/),
    text: () =>
      "Le serveur choisit la suite crypto et envoie sa part de clé : les secrets du handshake peuvent être dérivés.",
  },
  {
    id: "tls-certificate",
    test: has(/Certificate/),
    text: () =>
      "Le serveur prouve son identité : chaîne de certificats + signature qui montre qu’il détient la clé privée.",
  },
  {
    id: "tls-finished",
    test: has(/Finished/),
    text: () =>
      "Vérifie que tout le handshake est intact. Après ça, les données applicatives circulent chiffrées.",
  },
  {
    id: "tls-close",
    test: has(/close_notify/),
    text: ({ from }, { sender }) =>
      `${sender} annonce la fin propre de la session TLS${from === "server" ? " en retour" : ""}.`,
  },
  {
    id: "tls-app-data",
    test: has(/Application Data/),
    text: () =>
      "Données applicatives chiffrées dans un record TLS : seul le destinataire peut les lire.",
  },
  {
    id: "dns-referral",
    test: has(/Referral/),
    text: () =>
      "Ce serveur ne connaît pas la réponse finale, mais indique à qui demander ensuite (délégation NS).",
  },
  {
    id: "dns-response",
    test: (p) => p.kind === "dns" && /(Response|TTL=)/.test(p.info),
    text: () =>
      "Réponse DNS : l’adresse IP du nom demandé, avec une durée de mise en cache (TTL).",
  },
  {
    id: "dns-query",
    test: (p) => p.kind === "dns" && /query/i.test(p.info),
    text: () => "Question DNS : « quelle est l’adresse IP (enregistrement A) de ce nom ? »",
  },
  {
    id: "mqtt-connack",
    test: has(/^CONNACK/),
    text: () => "Le broker accepte la session MQTT (rc=0 : succès).",
  },
  {
    id: "mqtt-connect",
    test: has(/^CONNECT/),
    text: () =>
      "Le capteur ouvre une session MQTT : identifiant client et intervalle de keep-alive.",
  },
  {
    id: "mqtt-publish-qos1",
    test: has(/^PUBLISH QoS1/),
    text: () =>
      "Publication QoS 1 : le broker devra confirmer avec un PUBACK, sinon le message est renvoyé.",
  },
  {
    id: "mqtt-publish",
    test: has(/^PUBLISH/),
    text: () =>
      "Publication QoS 0 sur un topic : envoyée une fois, sans accusé de réception.",
  },
  {
    id: "mqtt-puback",
    test: has(/^PUBACK/),
    text: () => "Le broker confirme avoir reçu la publication QoS 1.",
  },
  {
    id: "sse-reconnect",
    test: has(/Last-Event-ID/),
    text: () =>
      "Reconnexion SSE : le client rappelle le dernier id reçu pour que le serveur puisse reprendre.",
  },
  {
    id: "sse-open",
    test: has(/text\/event-stream/),
    text: (p) =>
      p.from === "client"
        ? "Le navigateur ouvre un flux d’événements : la réponse restera ouverte."
        : "Le serveur accepte et garde la réponse ouverte pour pousser des événements.",
  },
  {
    id: "sse-event",
    test: has(/id: \d+/),
    text: () =>
      "Événement poussé par le serveur. Son id permettra de reprendre après une coupure.",
  },
  {
    id: "ws-upgrade",
    test: has(/Upgrade: websocket/),
    text: () =>
      "Requête HTTP spéciale : le client demande de basculer la connexion en WebSocket.",
  },
  {
    id: "ws-switch",
    test: has(/^101/),
    text: () =>
      "Le serveur accepte : à partir d’ici, la connexion ne parle plus HTTP mais des frames WebSocket.",
  },
  {
    id: "ws-ping",
    test: has(/^Ping$/),
    text: () => "Ping : vérifie que l’autre côté est toujours là (et garde le NAT ouvert).",
  },
  {
    id: "ws-pong",
    test: has(/^Pong$/),
    text: () => "Pong : réponse obligatoire au ping.",
  },
  {
    id: "ws-close",
    test: has(/^Close/),
    text: () => "Frame de fermeture WebSocket (1000 = fermeture normale).",
  },
  {
    id: "ws-text",
    test: has(/^Text:/),
    text: () => "Message applicatif dans une frame WebSocket texte, sans en-têtes HTTP.",
  },
  {
    id: "grpc-ok",
    test: has(/grpc-status: 0/),
    text: () => "Fin de l’appel RPC : le statut OK est porté par les trailers HTTP/2.",
  },
  {
    id: "grpc-error",
    test: has(/grpc-status: [1-9]/),
    text: () =>
      "Fin de l’appel en erreur : le code gRPC (ici NOT_FOUND) est dans les trailers.",
  },
  {
    id: "grpc-call",
    test: (p) => p.protocol === "gRPC" && /:path=/.test(p.info),
    text: () => "Début d’un appel RPC : la méthode appelée est dans le pseudo-en-tête :path.",
  },
  {
    id: "h2-preface",
    test: has(/preface|SETTINGS/),
    text: () =>
      "Ouverture HTTP/2 : préface de connexion + paramètres (taille de fenêtre, streams max…).",
  },
  {
    id: "h2-hpack",
    test: has(/HPACK/),
    text: () =>
      "En-têtes compressés : les valeurs déjà envoyées sont référencées par un index au lieu d’être répétées.",
  },
  {
    id: "http-request",
    test: has(/(^GET |:method=GET| GET \/)/),
    text: (_p, { sender }) => `Requête : ${sender} demande une ressource au serveur.`,
  },
  {
    id: "http-ok",
    test: has(/(200 OK|:status=200)/),
    text: () => "Réponse OK : la ressource demandée arrive.",
  },
  {
    id: "body-data",
    test: has(/^DATA/),
    text: () => "Corps du message, découpé en frames DATA sur son stream.",
  },
  {
    id: "udp-datagram",
    test: has(/datagram/i),
    text: () =>
      "Datagramme autonome : pas de numéro de séquence, pas d’accusé de réception, pas de connexion.",
  },
  {
    id: "tcp-syn-ack",
    test: has(/\[SYN, ACK\]/),
    text: (_p, { sender }) =>
      `${sender} accepte la connexion, accuse réception du SYN et donne son propre numéro de séquence initial.`,
  },
  {
    id: "tcp-syn",
    test: has(/\[SYN\]/),
    text: (_p, { sender }) =>
      `${sender} demande l’ouverture d’une connexion et propose son numéro de séquence initial.`,
  },
  {
    id: "tcp-fin",
    test: has(/FIN/),
    text: (_p, { sender }) =>
      `${sender} n’a plus rien à envoyer : il ferme son sens de la connexion.`,
  },
  {
    id: "tcp-segment",
    test: has(/Seq=\d+ Len=\d+/),
    text: (p) =>
      `Segment de données : ${numberField(p.info, "Len") ?? "?"} octets à partir de l’octet ${numberField(p.info, "Seq") ?? "?"}.`,
  },
  {
    id: "tcp-ack",
    test: (p) => p.kind === "ack" || /^\[ACK\]/.test(p.info),
    text: (p) => {
      const ack = numberField(p.info, "Ack");
      if (ack === "1") {
        return "Accusé de réception du SYN-ACK : la connexion est établie des deux côtés.";
      }
      return ack
        ? `Accusé de réception : tout est bien arrivé jusqu’à l’octet ${Number(ack) - 1}.`
        : "Accusé de réception : confirme ce qui a été reçu.";
    },
  },
];

export function explainPacket(
  packet: PacketEvent,
  ctx: RuleContext,
  names: { sender: string; receiver: string },
): { rule: string; text: string } {
  const rule = RULES.find((r) => r.test(packet, ctx));
  const base = rule
    ? rule.text(packet, names)
    : `Message ${packet.protocol} envoyé par ${names.sender}.`;
  const text = packet.lost
    ? `Perdu en route : ${names.receiver} ne le recevra jamais. ${base}`
    : base;
  return { rule: rule?.id ?? "fallback", text };
}

export function packetVisibility(
  packet: PacketEvent,
  protocolId: string,
): { visibility: Visibility; note: string } {
  if (isTcpControl(packet)) {
    return {
      visibility: "partiel",
      note: "Pas de charge utile : seuls les en-têtes IP et TCP (adresses, ports, flags) circulent, et ils sont toujours lisibles.",
    };
  }
  if (packet.kind === "dns") {
    return {
      visibility: "clair",
      note: "DNS classique n’est pas chiffré : n’importe qui sur le chemin voit le nom demandé et la réponse.",
    };
  }
  if (/Client Hello|Initial/.test(packet.info)) {
    return {
      visibility: "partiel",
      note: "Le handshake démarre en clair : le nom du site (SNI) reste visible, mais pas les clés.",
    };
  }
  if (/^Server Hello$/.test(packet.info)) {
    return {
      visibility: "partiel",
      note: "ServerHello est lisible ; tout ce qui suit dans le handshake est déjà chiffré.",
    };
  }
  if (ENCRYPTED_PROTOCOLS.has(protocolId)) {
    return {
      visibility: "chiffré",
      note: "Un observateur voit les adresses IP, les ports et la taille — pas le contenu.",
    };
  }
  return {
    visibility: "clair",
    note: "Rien n’est chiffré : un observateur sur le chemin peut lire tout le contenu.",
  };
}

export function describePacket(
  packet: PacketEvent,
  protocol: ProtocolDefinition,
): PacketAnatomy {
  const { nodes, id: protocolId } = protocol;
  const sender = endpoint(nodes, packet.from, protocolId);
  const receiver = endpoint(nodes, packet.to, protocolId);
  const path = expandRoute(packet.from, packet.to).map((id) =>
    endpoint(nodes, id, protocolId),
  );

  const transport = transportOf(packet, protocolId);
  const ports = resolvePorts(packet, protocolId, transport);
  const flat = protocol.steps.flatMap((s) => s.packets);
  const previous = flat[flat.findIndex((p) => p.id === packet.id) - 1];
  const { rule, text } = explainPacket(packet, { protocolId, previous }, {
    sender: sender.label,
    receiver: receiver.label,
  });
  const { visibility, note } = packetVisibility(packet, protocolId);

  const transportFields: AnatomyField[] = [
    { label: "Port source", value: String(ports.src) },
    { label: "Port destination", value: String(ports.dst) },
  ];
  if (transport === "TCP") {
    transportFields.push({
      label: "Flags",
      value: parseTcpFlags(packet.info, packet.kind).join(", "),
    });
    for (const key of ["Seq", "Ack", "Len", "SACK"]) {
      const v = numberField(packet.info, key);
      if (v) transportFields.push({ label: key, value: v });
    }
  }

  const crossesNat =
    path.some((n) => n.id === "router") &&
    path.some((n) => n.id === "internet") &&
    (packet.from === "client" || packet.to === "client");
  const natNote = crossesNat
    ? packet.from === "client"
      ? `Au passage du routeur, la NAT remplace la source privée ${sender.address} par l’IP publique ${PUBLIC_NAT_IP}.`
      : `Sur Internet, ce paquet vise l’IP publique ${PUBLIC_NAT_IP} ; la NAT du routeur le renvoie vers ${receiver.address}.`
    : undefined;

  const control = isTcpControl(packet);
  const rawTcp = packet.protocol === "TCP";
  const payloadLen = numberField(packet.info, "Len");
  const layers: AnatomyLayer[] = [
    ...(control
      ? []
      : [
          {
            id: "app" as const,
            osi: 7 as const,
            name: rawTcp ? "Données" : packet.protocol,
            fields: rawTcp
              ? [{ label: "Charge utile", value: `${payloadLen ?? "1460"} octets` }]
              : [{ label: "Message", value: packet.info }],
            note: rawTcp
              ? "TCP transporte un flux d’octets : il ne sait pas ce qu’il y a dedans."
              : undefined,
          },
        ]),
    {
      id: "transport",
      osi: 4,
      name: transport,
      fields: transportFields,
      note:
        transport === "UDP"
          ? "UDP : ni connexion, ni accusé de réception, ni retransmission."
          : control
            ? "Segment de contrôle : aucune donnée applicative, seulement l’en-tête TCP."
            : undefined,
    },
    {
      id: "ip",
      osi: 3,
      name: "IP",
      fields: [
        { label: "Source", value: sender.address },
        { label: "Destination", value: receiver.address },
        { label: "Protocole", value: transport === "TCP" ? "6 (TCP)" : "17 (UDP)" },
        { label: "Sauts", value: String(Math.max(1, path.length - 1)) },
        { label: "Taille totale", value: packet.size },
      ],
      note: natNote,
    },
  ];

  return {
    direction: packetDirection(packet),
    sender,
    receiver,
    path,
    meaning: text,
    rule,
    layers,
    visibility,
    visibilityNote: note,
  };
}
