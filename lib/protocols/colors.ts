import type { PacketKind } from "./types";

export const KIND_COLOR: Record<PacketKind, string> = {
  dns: "#38bdf8",
  tcp: "#60a5fa",
  tls: "#c084fc",
  http: "#34d399",
  ws: "#fbbf24",
  udp: "#fb923c",
  quic: "#2dd4bf",
  data: "#f472b6",
  ack: "#94a3b8",
  mqtt: "#a3e635",
  grpc: "#818cf8",
  sse: "#22d3ee",
};
