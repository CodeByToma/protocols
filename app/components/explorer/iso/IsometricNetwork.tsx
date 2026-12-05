"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { KIND_COLOR } from "@/lib/protocols/colors";
import { expandRoute, routeLinks } from "@/lib/protocols/routing";
import type {
  NetworkNode,
  NodeId,
  PacketEvent,
  ProtocolStep,
} from "@/lib/protocols/types";
import { GlyphDevice, GLYPH_ANCHOR, GLYPH_PORTS, iso } from "./glyphs";

/**
 * Compact diorama — every node + label stays inside the viewBox.
 */
const PLACE: Partial<
  Record<
    NodeId,
    {
      device: [number, number];
      label: [number, number];
      kind: keyof typeof GLYPH_ANCHOR;
    }
  >
> = {
  client: { device: [36, 188], label: [78, 278], kind: "laptop" },
  router: { device: [155, 138], label: [198, 238], kind: "router" },
  internet: { device: [275, 168], label: [325, 278], kind: "cloud" },
  dns: { device: [305, 58], label: [395, 72], kind: "dns" },
  server: { device: [430, 108], label: [480, 248], kind: "server" },
  broker: { device: [430, 108], label: [480, 248], kind: "dns" },
  peer: { device: [430, 108], label: [480, 248], kind: "server" },
  stun: { device: [305, 58], label: [395, 72], kind: "dns" },
  signal: { device: [275, 168], label: [325, 278], kind: "cloud" },
};

const SCALE = 32;
const VIEW_W = 560;
const VIEW_H = 330;
const VIEW = `0 0 ${VIEW_W} ${VIEW_H}`;

type Pt = [number, number];

function laneKey(a: NodeId, b: NodeId) {
  return [a, b].sort().join("|");
}

function toCanvas(device: Pt, local: Pt): Pt {
  return [device[0] + local[0] * SCALE, device[1] + local[1] * SCALE];
}

/** Base-center of a glyph in canvas space. */
function nodeCenter(id: NodeId): Pt | null {
  const place = PLACE[id];
  if (!place) return null;
  const local = GLYPH_ANCHOR[place.kind] ?? ([1, 1] as Pt);
  return toCanvas(place.device, iso(local[0], local[1], 0));
}

/**
 * Dock on the painted port facing `neighbor` — cables plug into the glyph.
 */
function nodeDock(self: NodeId, neighbor: NodeId): Pt | null {
  const place = PLACE[self];
  const center = nodeCenter(self);
  const target = nodeCenter(neighbor);
  if (!place || !center || !target) return null;
  const ports = GLYPH_PORTS[place.kind];
  if (!ports?.length) return center;

  const vx = target[0] - center[0];
  const vy = target[1] - center[1];
  let best: Pt = toCanvas(place.device, ports[0]);
  let bestScore = -Infinity;
  for (const local of ports) {
    const p = toCanvas(place.device, local);
    const score = (p[0] - center[0]) * vx + (p[1] - center[1]) * vy;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

function buildLinks(nodes: NetworkNode[]): Array<[NodeId, NodeId]> {
  const ids = new Set(nodes.map((n) => n.id));
  const pairs = new Set<string>();
  const result: Array<[NodeId, NodeId]> = [];
  const add = (a: NodeId, b: NodeId) => {
    if (!ids.has(a) || !ids.has(b)) return;
    const key = laneKey(a, b);
    if (pairs.has(key)) return;
    pairs.add(key);
    result.push([a, b]);
  };
  add("client", "router");
  add("router", "internet");
  add("internet", "dns");
  add("internet", "server");
  add("internet", "broker");
  add("internet", "peer");
  if (ids.has("router") && ids.has("server") && !ids.has("internet")) {
    add("router", "server");
  }
  return result;
}

/** Mild bend so the cable still meets the port head-on. */
function controlFor(aId: NodeId, bId: NodeId, a: Pt, b: Pt): Pt {
  const key = laneKey(aId, bId);
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  switch (key) {
    case "client|router":
      return [mx - 6, Math.min(a[1], b[1]) - 14];
    case "internet|router":
      return [mx + 4, Math.max(a[1], b[1]) + 18];
    case "dns|internet":
      return [Math.min(a[0], b[0]) - 14, my];
    case "internet|server":
    case "broker|internet":
    case "internet|peer":
      return [mx + 6, Math.max(a[1], b[1]) + 20];
    case "router|server":
      return [mx, Math.max(a[1], b[1]) + 24];
    default:
      return [mx, my + 12];
  }
}

function laneGeometry(aId: NodeId, bId: NodeId) {
  const a = nodeDock(aId, bId);
  const b = nodeDock(bId, aId);
  if (!a || !b) return null;
  const c = controlFor(aId, bId, a, b);
  return { a, b, c };
}

function quadPoint(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
  ];
}

function quadLength(a: Pt, c: Pt, b: Pt, samples = 24): number {
  let len = 0;
  let prev = a;
  for (let i = 1; i <= samples; i++) {
    const p = quadPoint(a, c, b, i / samples);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  return len;
}

function pointAlongRoute(route: NodeId[], t: number): Pt | null {
  if (route.length === 0) return null;
  if (route.length === 1) return nodeCenter(route[0]);

  const segs: Array<{ a: Pt; c: Pt; b: Pt; len: number }> = [];
  for (let i = 0; i < route.length - 1; i++) {
    const geo = laneGeometry(route[i], route[i + 1]);
    if (!geo) continue;
    segs.push({
      a: geo.a,
      c: geo.c,
      b: geo.b,
      len: Math.max(1, quadLength(geo.a, geo.c, geo.b)),
    });
  }
  if (!segs.length) return null;

  const total = segs.reduce((s, g) => s + g.len, 0);
  let dist = Math.min(1, Math.max(0, t)) * total;
  for (const seg of segs) {
    if (dist <= seg.len) {
      return quadPoint(seg.a, seg.c, seg.b, dist / seg.len);
    }
    dist -= seg.len;
  }
  return segs[segs.length - 1].b;
}

interface IsometricNetworkProps {
  nodes: NetworkNode[];
  step: ProtocolStep;
  flyingPacket: PacketEvent | null;
  speed?: number;
}

export function IsometricNetwork({
  nodes,
  step,
  flyingPacket,
  speed = 0.5,
}: IsometricNetworkProps) {
  const uid = useId().replace(/:/g, "");
  const links = useMemo(() => buildLinks(nodes), [nodes]);
  const activeSet = useMemo(() => {
    const set = new Set(step.activeLinks.map(([a, b]) => laneKey(a, b)));
    if (flyingPacket) {
      for (const [a, b] of routeLinks(flyingPacket.from, flyingPacket.to)) {
        set.add(laneKey(a, b));
      }
    }
    return set;
  }, [step.activeLinks, flyingPacket]);
  const highlight = useMemo(() => {
    const set = new Set(step.highlight);
    if (flyingPacket) {
      expandRoute(flyingPacket.from, flyingPacket.to).forEach((id) =>
        set.add(id),
      );
    }
    return set;
  }, [step.highlight, flyingPacket]);

  const route = useMemo(
    () =>
      flyingPacket ? expandRoute(flyingPacket.from, flyingPacket.to) : null,
    [flyingPacket],
  );

  const [packetT, setPacketT] = useState(0);

  useEffect(() => {
    if (!flyingPacket || !route) {
      setPacketT(0);
      return;
    }
    setPacketT(0);
    let raf = 0;
    const hops = Math.max(1, route.length - 1);
    const base = flyingPacket.lost ? 900 + hops * 420 : 1200 + hops * 560;
    const dur = Math.round(base / Math.max(0.25, speed));
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      setPacketT(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flyingPacket, route, speed]);

  const packetPos = useMemo(() => {
    if (!flyingPacket || !route) return null;
    const progress = flyingPacket.lost ? Math.min(packetT, 0.55) : packetT;
    const pos = pointAlongRoute(route, progress);
    if (!pos) return null;
    return {
      x: pos[0],
      y: pos[1],
      color: KIND_COLOR[flyingPacket.kind],
      label: flyingPacket.lost
        ? `${flyingPacket.protocol} perdu`
        : flyingPacket.protocol,
      faded: Boolean(flyingPacket.lost && packetT > 0.45),
    };
  }, [flyingPacket, route, packetT]);

  return (
    <div className="iso-stage relative h-full w-full overflow-hidden">
      <svg
        className="network h-full w-full"
        viewBox={VIEW}
        preserveAspectRatio="xMidYMid meet"
        aria-label="Scène réseau"
      >
        <defs>
          <pattern
            id={`dots-${uid}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" className="iso-dot" />
          </pattern>
          <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--stage-hi)" />
            <stop offset="100%" stopColor="var(--stage-lo)" />
          </linearGradient>
        </defs>

        <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill={`url(#sky-${uid})`} />
        <rect
          x={0}
          y={0}
          width={VIEW_W}
          height={VIEW_H}
          fill={`url(#dots-${uid})`}
          opacity={0.5}
        />

        {nodes.map((node) => {
          const place = PLACE[node.id];
          if (!place) return null;
          const [dx, dy] = place.device;
          const on = highlight.size === 0 || highlight.has(node.id);
          const active = highlight.has(node.id);
          return (
            <g
              key={`dev-${node.id}`}
              className={`iso-node${active ? " is-active" : ""}`}
              opacity={on ? 1 : 0.55}
            >
              <g transform={`translate(${dx} ${dy}) scale(${SCALE})`}>
                <GlyphDevice kind={node.kind} active={active} />
              </g>
            </g>
          );
        })}

        {/* Cables above devices, under labels — endpoints sit on port nubs */}
        <g className="lanes">
          {links.map(([a, b]) => {
            const geo = laneGeometry(a, b);
            if (!geo) return null;
            const active = activeSet.has(laneKey(a, b));
            return (
              <path
                key={laneKey(a, b)}
                d={`M ${geo.a[0]} ${geo.a[1]} Q ${geo.c[0]} ${geo.c[1]} ${geo.b[0]} ${geo.b[1]}`}
                className={active ? "iso-lane is-active" : "iso-lane"}
                fill="none"
              />
            );
          })}
        </g>

        <g className="docks">
          {links.map(([a, b]) => {
            const geo = laneGeometry(a, b);
            if (!geo) return null;
            const active = activeSet.has(laneKey(a, b));
            const cls = active ? "iso-dock is-active" : "iso-dock";
            return (
              <g key={`dock-${laneKey(a, b)}`}>
                <circle cx={geo.a[0]} cy={geo.a[1]} r={3.6} className={cls} />
                <circle cx={geo.b[0]} cy={geo.b[1]} r={3.6} className={cls} />
              </g>
            );
          })}
        </g>

        {nodes.map((node) => {
          const place = PLACE[node.id];
          if (!place) return null;
          const [lx, ly] = place.label;
          const on = highlight.size === 0 || highlight.has(node.id);
          return (
            <g key={`lbl-${node.id}`} opacity={on ? 1 : 0.55} transform={`translate(${lx} ${ly})`}>
              <rect
                className="iso-label-chip"
                x={-48}
                y={-11}
                width={96}
                height={34}
                rx={6}
              />
              <text className="iso-label-name" x={0} y={3} textAnchor="middle">
                {node.label}
              </text>
              <text className="iso-label-ip" x={0} y={16} textAnchor="middle">
                {node.subtitle}
              </text>
            </g>
          );
        })}

        {packetPos && (
          <g
            transform={`translate(${packetPos.x} ${packetPos.y})`}
            opacity={packetPos.faded ? 0.28 : 1}
          >
            <rect
              x={-30}
              y={-11}
              width={60}
              height={22}
              rx={5}
              fill={packetPos.color}
              stroke="none"
            />
            <text
              x={0}
              y={5}
              textAnchor="middle"
              fill="#0b1220"
              style={{
                fontSize: 10,
                fontWeight: 700,
                fontFamily: "var(--font-plex), monospace",
              }}
            >
              {packetPos.label}
            </text>
            {flyingPacket?.lost && packetPos.faded && (
              <g stroke="#dc2626" strokeWidth={2.2} strokeLinecap="round">
                <line x1={-10} y1={-22} x2={10} y2={-6} />
                <line x1={10} y1={-22} x2={-10} y2={-6} />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
