import { describe, expect, it } from "vitest";
import { getProtocol, PROTOCOLS } from "./catalog";
import { expandRoute } from "./routing";
import type { NodeId } from "./types";

describe("PROTOCOLS catalog", () => {
  it("exposes 12 scenarios with unique ids", () => {
    expect(PROTOCOLS).toHaveLength(12);
    const ids = PROTOCOLS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("getProtocol falls back to the first protocol", () => {
    expect(getProtocol("http").id).toBe("http");
    expect(getProtocol("does-not-exist").id).toBe(PROTOCOLS[0].id);
  });

  it("every protocol has meta, nodes and at least one step", () => {
    for (const protocol of PROTOCOLS) {
      expect(protocol.name.length).toBeGreaterThan(0);
      expect(protocol.nodes.length).toBeGreaterThan(0);
      expect(protocol.steps.length).toBeGreaterThan(0);
      expect(protocol.meta.osi).toBeGreaterThanOrEqual(1);
      expect(protocol.meta.osi).toBeLessThanOrEqual(7);
      expect(protocol.meta.rfc.length).toBeGreaterThan(0);
    }
  });

  it("step and packet ids are unique within each protocol", () => {
    for (const protocol of PROTOCOLS) {
      const stepIds = protocol.steps.map((s) => s.id);
      expect(new Set(stepIds).size).toBe(stepIds.length);

      const packetIds = protocol.steps.flatMap((s) => s.packets.map((p) => p.id));
      expect(new Set(packetIds).size).toBe(packetIds.length);
    }
  });

  it("highlights, links and packets only reference nodes that exist", () => {
    for (const protocol of PROTOCOLS) {
      const nodeIds = new Set(protocol.nodes.map((n) => n.id));

      for (const step of protocol.steps) {
        for (const id of step.highlight) {
          expect(nodeIds.has(id), `${protocol.id}/${step.id} highlight ${id}`).toBe(
            true,
          );
        }
        for (const [a, b] of step.activeLinks) {
          expect(nodeIds.has(a), `${protocol.id}/${step.id} link ${a}`).toBe(true);
          expect(nodeIds.has(b), `${protocol.id}/${step.id} link ${b}`).toBe(true);
        }
        for (const packet of step.packets) {
          expect(
            nodeIds.has(packet.from),
            `${protocol.id}/${step.id} packet from ${packet.from}`,
          ).toBe(true);
          expect(
            nodeIds.has(packet.to),
            `${protocol.id}/${step.id} packet to ${packet.to}`,
          ).toBe(true);
        }
      }
    }
  });

  it("every packet route expands to a usable path", () => {
    for (const protocol of PROTOCOLS) {
      for (const step of protocol.steps) {
        for (const packet of step.packets) {
          const route = expandRoute(packet.from, packet.to);
          expect(route[0]).toBe(packet.from);
          expect(route[route.length - 1]).toBe(packet.to);
          expect(route.length).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  it("activeLinks endpoints are ordered pairs of known NodeIds", () => {
    const known = new Set<NodeId>([
      "client",
      "router",
      "internet",
      "dns",
      "server",
      "peer",
      "stun",
      "signal",
      "broker",
    ]);
    for (const protocol of PROTOCOLS) {
      for (const step of protocol.steps) {
        for (const [a, b] of step.activeLinks) {
          expect(known.has(a)).toBe(true);
          expect(known.has(b)).toBe(true);
          expect(a).not.toBe(b);
        }
      }
    }
  });
});
