export type NodeId =
  | "client"
  | "router"
  | "internet"
  | "dns"
  | "server"
  | "peer"
  | "stun"
  | "signal"
  | "broker";

export type PacketKind =
  | "dns"
  | "tcp"
  | "tls"
  | "http"
  | "ws"
  | "udp"
  | "quic"
  | "data"
  | "ack"
  | "mqtt"
  | "grpc"
  | "sse";

export type ProtocolCategory = "core" | "application" | "security" | "transport";

export interface NetworkNode {
  id: NodeId;
  label: string;
  subtitle: string;
  /** Layout coords (percent) mapped into the 3D diorama. */
  x: number;
  y: number;
  kind: "laptop" | "router" | "cloud" | "dns" | "server" | "phone" | "broker";
}

export interface PacketEvent {
  id: string;
  time: number;
  from: NodeId;
  to: NodeId;
  protocol: string;
  info: string;
  size: string;
  kind: PacketKind;
  /** Packet dropped mid-flight (failure demo). */
  lost?: boolean;
}

/** Visual annotation drawn on the network schema (not the bottom panel). */
export interface SceneCallout {
  at: NodeId;
  /** Short human action / observation. */
  text: string;
  /** Optional second line (URL, packet snippet…). */
  detail?: string;
  /** `browser` draws a mini address bar; `bubble` is a speech card. */
  variant?: "bubble" | "browser";
  side?: "above" | "below" | "left" | "right";
}

export interface ProtocolStep {
  id: string;
  title: string;
  subtitle: string;
  narrative: string;
  highlight: NodeId[];
  activeLinks: Array<[NodeId, NodeId]>;
  packets: PacketEvent[];
  nextHop?: string;
  /** Story told directly on the diagram for this step. */
  scene?: SceneCallout[];
}

export interface ProtocolMeta {
  layer: string;
  /** OSI / TCP-IP layer number for the header chips (1–7). */
  osi: number;
  port: string;
  transport: string;
  format: string;
  methods?: string;
  rfc: string;
}

export interface LegendItem {
  color: string;
  label: string;
}

export interface ProtocolDefinition {
  id: string;
  name: string;
  fullName: string;
  summary: string;
  category: ProtocolCategory;
  meta: ProtocolMeta;
  legend?: LegendItem[];
  nodes: NetworkNode[];
  steps: ProtocolStep[];
}
