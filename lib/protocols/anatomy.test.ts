import { describe, expect, it } from "vitest";
import {
  describePacket,
  packetDirection,
  parseTcpFlags,
  PUBLIC_NAT_IP,
  type PacketAnatomy,
} from "./anatomy";
import { getProtocol, PROTOCOLS } from "./catalog";
import type { PacketEvent, ProtocolDefinition } from "./types";

function field(anatomy: PacketAnatomy, layer: string, label: string) {
  return anatomy.layers.find((l) => l.id === layer)?.fields.find((f) => f.label === label)
    ?.value;
}

function firstPacket(
  protocolId: string,
  predicate: (p: PacketEvent) => boolean,
): { protocol: ProtocolDefinition; packet: PacketEvent } {
  const protocol = getProtocol(protocolId);
  expect(protocol.id).toBe(protocolId);
  const found = protocol.steps.flatMap((s) => s.packets).find(predicate);
  if (!found) throw new Error(`no matching packet in ${protocolId}`);
  return { protocol, packet: found };
}

describe("parseTcpFlags", () => {
  it("reads bracketed flags", () => {
    expect(parseTcpFlags("52344 → 80 [SYN, ACK]", "tcp")).toEqual(["SYN", "ACK"]);
  });

  it("defaults payload segments to PSH, ACK and bare acks to ACK", () => {
    expect(parseTcpFlags("GET / HTTP/1.1", "http")).toEqual(["PSH", "ACK"]);
    expect(parseTcpFlags("Dup ACK#1 Ack=1461", "ack")).toEqual(["ACK"]);
  });
});

describe("describePacket", () => {
  it("decodes the HTTP SYN: ports, flags, clear visibility and NAT", () => {
    const { protocol, packet: p } = firstPacket("http", (x) => x.info.includes("[SYN]"));
    const a = describePacket(p, protocol);
    expect(a.direction).toBe("aller");
    expect(field(a, "transport", "Port source")).toBe("52344");
    expect(field(a, "transport", "Port destination")).toBe("80");
    expect(field(a, "transport", "Flags")).toBe("SYN");
    expect(field(a, "ip", "Protocole")).toBe("6 (TCP)");
    expect(a.layers.find((l) => l.id === "ip")?.note).toContain(PUBLIC_NAT_IP);
    expect(a.visibility).toBe("partiel");
    expect(a.rule).toBe("tcp-syn");
  });

  it("drops the application layer for TCP control segments only", () => {
    const syn = firstPacket("http", (x) => x.info.includes("[SYN]"));
    expect(describePacket(syn.packet, syn.protocol).layers.map((l) => l.id)).toEqual([
      "transport",
      "ip",
    ]);

    const pong = firstPacket("websocket", (x) => x.info === "Pong");
    const a = describePacket(pong.packet, pong.protocol);
    expect(a.layers[0].id).toBe("app");
    expect(a.visibility).toBe("clair");
  });

  it("recognises the handshake and closing ACKs from the previous packet", () => {
    const hs = firstPacket("https", (x) => x.info === "[ACK]");
    expect(describePacket(hs.packet, hs.protocol).rule).toBe("tcp-handshake-ack");

    const protocol = getProtocol("tcp");
    const last = protocol.steps.at(-1)?.packets.at(-1);
    if (!last) throw new Error("tcp scenario has no closing packet");
    expect(describePacket(last, protocol).rule).toBe("tcp-close-ack");
  });

  it("puts DNS on UDP/53 and marks it readable by everyone", () => {
    const { protocol, packet: p } = firstPacket("dns", (x) => x.from === "client");
    const a = describePacket(p, protocol);
    expect(a.layers.find((l) => l.id === "transport")?.name).toBe("UDP");
    expect(field(a, "transport", "Port destination")).toBe("53");
    expect(field(a, "ip", "Protocole")).toBe("17 (UDP)");
    expect(a.visibility).toBe("clair");
  });

  it("treats resolver → root queries as outgoing with UDP/53", () => {
    const { protocol, packet: p } = firstPacket("dns", (x) => x.info.startsWith("Query to root"));
    const a = describePacket(p, protocol);
    expect(a.direction).toBe("aller");
    expect(field(a, "transport", "Port destination")).toBe("53");
  });

  it("marks HTTPS application data as encrypted", () => {
    const { protocol, packet: p } = firstPacket("https", (x) =>
      x.info.startsWith("Application Data"),
    );
    expect(describePacket(p, protocol).visibility).toBe("chiffré");
  });

  it("keeps the SNI-bearing Client Hello partially visible", () => {
    const { protocol, packet: p } = firstPacket("tls", (x) => x.info === "Client Hello");
    expect(describePacket(p, protocol).visibility).toBe("partiel");
  });

  it("explains lost segments and parses Seq/Len", () => {
    const { protocol, packet: p } = firstPacket("tcp", (x) => x.lost === true);
    const a = describePacket(p, protocol);
    expect(a.meaning).toMatch(/^Perdu en route/);
    expect(field(a, "transport", "Seq")).toBe("1461");
    expect(field(a, "transport", "Len")).toBe("1460");
  });

  it("parses SACK blocks on duplicate ACKs", () => {
    const { protocol, packet: p } = firstPacket("tcp", (x) => x.info.startsWith("Dup ACK#1"));
    const a = describePacket(p, protocol);
    expect(a.direction).toBe("retour");
    expect(field(a, "transport", "SACK")).toBe("2921-4381");
    expect(a.rule).toBe("tcp-dupack");
  });

  it("uses the MQTT broker port", () => {
    const { protocol, packet: p } = firstPacket("mqtt", (x) => x.info.startsWith("CONNECT "));
    expect(field(describePacket(p, protocol), "transport", "Port destination")).toBe("1883");
  });

  it("path starts at the sender and ends at the receiver", () => {
    const { protocol, packet: p } = firstPacket("http", (x) => x.info.startsWith("GET"));
    const a = describePacket(p, protocol);
    expect(a.path[0].id).toBe(p.from);
    expect(a.path.at(-1)?.id).toBe(p.to);
  });

  it("has a specific explanation for every packet in the catalog", () => {
    for (const protocol of PROTOCOLS) {
      for (const step of protocol.steps) {
        for (const p of step.packets) {
          const a = describePacket(p, protocol);
          expect(a.rule, `${protocol.id}/${p.id} "${p.info}"`).not.toBe("fallback");
          expect(a.meaning.length).toBeGreaterThan(10);
          expect(packetDirection(p)).toMatch(/^(aller|retour)$/);
        }
      }
    }
  });
});
