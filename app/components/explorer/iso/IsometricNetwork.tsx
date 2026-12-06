"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { KIND_COLOR } from "@/lib/protocols/colors";
import { expandRoute, routeLinks } from "@/lib/protocols/routing";
import { sceneForStep } from "@/lib/protocols/scenes";
import type {
  NetworkNode,
  NodeId,
  PacketEvent,
  ProtocolStep,
} from "@/lib/protocols/types";
import { GlyphDevice, GLYPH_BOUNDS, glyphKind } from "./glyphs";
import { SceneCallouts, calloutBounds } from "./SceneCallouts";

type Pt = [number, number];
type LabelSide = "below" | "right";

interface Slot {
  cx: number;
  cy: number;
  label: LabelSide;
}

/** Path layout: one readable row, the resolver sits above the Internet. */
const SLOTS: Partial<Record<NodeId, Slot>> = {
  client: { cx: 0, cy: 0, label: "below" },
  router: { cx: 170, cy: 0, label: "below" },
  internet: { cx: 340, cy: 0, label: "below" },
  signal: { cx: 340, cy: 0, label: "below" },
  server: { cx: 510, cy: 0, label: "below" },
  broker: { cx: 510, cy: 0, label: "below" },
  peer: { cx: 510, cy: 0, label: "below" },
  dns: { cx: 340, cy: -140, label: "right" },
  stun: { cx: 340, cy: -140, label: "right" },
};

const SCALE = 24;
const PORT_GAP = 7;
const CORNER_R = 10;
const FRAME_PAD = 26;
const NAME_CHAR_W = 7;
const IP_CHAR_W = 5.6;
const ZOOM_MIN = 0.6;
const ZOOM_MAX = 2.4;

interface NodeBox {
  id: NodeId;
  kind: string;
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  /** Translation that centers the glyph silhouette on (cx, cy). */
  ox: number;
  oy: number;
  label: LabelSide;
  name: string;
  sub: string;
}

interface Bounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

function laneKey(a: NodeId, b: NodeId) {
  return [a, b].sort().join("|");
}

function buildBoxes(nodes: NetworkNode[]): Map<NodeId, NodeBox> {
  const map = new Map<NodeId, NodeBox>();
  for (const node of nodes) {
    const slot = SLOTS[node.id];
    if (!slot) continue;
    const b = GLYPH_BOUNDS[glyphKind(node.kind)];
    map.set(node.id, {
      id: node.id,
      kind: node.kind,
      cx: slot.cx,
      cy: slot.cy,
      hw: ((b.maxX - b.minX) * SCALE) / 2,
      hh: ((b.maxY - b.minY) * SCALE) / 2,
      ox: slot.cx - ((b.minX + b.maxX) / 2) * SCALE,
      oy: slot.cy - ((b.minY + b.maxY) / 2) * SCALE,
      label: slot.label,
      name: node.label,
      sub: node.subtitle ?? "",
    });
  }
  return map;
}

function labelAnchor(box: NodeBox): { x: number; y: number; anchor: "middle" | "start" } {
  if (box.label === "right") {
    return { x: box.cx + box.hw + 12, y: box.cy - 2, anchor: "start" };
  }
  return { x: box.cx, y: box.cy + box.hh + 18, anchor: "middle" };
}

/** Content bounds including labels and scene callouts, so nothing is clipped. */
function fitBounds(
  boxes: Map<NodeId, NodeBox>,
  callouts: ReturnType<typeof sceneForStep>,
): Bounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const grow = (x0: number, y0: number, x1: number, y1: number) => {
    minX = Math.min(minX, x0);
    minY = Math.min(minY, y0);
    maxX = Math.max(maxX, x1);
    maxY = Math.max(maxY, y1);
  };
  for (const box of boxes.values()) {
    grow(box.cx - box.hw, box.cy - box.hh, box.cx + box.hw, box.cy + box.hh);
    const textW = Math.max(box.name.length * NAME_CHAR_W, box.sub.length * IP_CHAR_W);
    const l = labelAnchor(box);
    if (l.anchor === "start") grow(l.x, l.y - 12, l.x + textW, l.y + 16);
    else grow(l.x - textW / 2, l.y - 12, l.x + textW / 2, l.y + 16);
  }
  for (const b of calloutBounds(boxes, callouts)) {
    grow(b.x0, b.y0, b.x1, b.y1);
  }
  if (!Number.isFinite(minX)) return { x: 0, y: 0, w: 100, h: 100 };
  return {
    x: minX - FRAME_PAD,
    y: minY - FRAME_PAD,
    w: maxX - minX + FRAME_PAD * 2,
    h: maxY - minY + FRAME_PAD * 2,
  };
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

/** Orthogonal route that leaves and enters each glyph just outside its silhouette. */
function lanePoints(from: NodeBox, to: NodeBox): Pt[] {
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;
  const right = (b: NodeBox): Pt => [b.cx + b.hw + PORT_GAP, b.cy];
  const left = (b: NodeBox): Pt => [b.cx - b.hw - PORT_GAP, b.cy];
  const top = (b: NodeBox): Pt => [b.cx, b.cy - b.hh - PORT_GAP];
  const bottom = (b: NodeBox): Pt => [b.cx, b.cy + b.hh + PORT_GAP];

  if (Math.abs(dy) < 4) {
    return dx >= 0 ? [right(from), left(to)] : [left(from), right(to)];
  }
  if (Math.abs(dx) < 4) {
    return dy >= 0 ? [bottom(from), top(to)] : [top(from), bottom(to)];
  }
  const start = dx >= 0 ? right(from) : left(from);
  const end = dy >= 0 ? top(to) : bottom(to);
  return [start, [end[0], start[1]], end];
}

function roundedPath(points: Pt[], radius = CORNER_R): string {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    const d1 = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]) || 1;
    const d2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]) || 1;
    const r = Math.min(radius, d1 / 2, d2 / 2);
    const before: Pt = [
      curr[0] - ((curr[0] - prev[0]) / d1) * r,
      curr[1] - ((curr[1] - prev[1]) / d1) * r,
    ];
    const after: Pt = [
      curr[0] + ((next[0] - curr[0]) / d2) * r,
      curr[1] + ((next[1] - curr[1]) / d2) * r,
    ];
    d += ` L ${before[0]} ${before[1]} Q ${curr[0]} ${curr[1]} ${after[0]} ${after[1]}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

function polylineLength(points: Pt[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return len;
}

function pointAlong(points: Pt[], t: number): Pt | null {
  if (points.length === 0) return null;
  let dist = Math.min(1, Math.max(0, t)) * polylineLength(points);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (dist <= seg) {
      const u = dist / seg;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    }
    dist -= seg;
  }
  return points[points.length - 1];
}

interface IsometricNetworkProps {
  nodes: NetworkNode[];
  step: ProtocolStep;
  flyingPacket: PacketEvent | null;
  speed?: number;
  /** When false, the in-flight packet freezes in place. */
  playing?: boolean;
}

export function IsometricNetwork({
  nodes,
  step,
  flyingPacket,
  speed = 0.5,
  playing = true,
}: IsometricNetworkProps) {
  const uid = useId().replace(/:/g, "");
  const markerId = `arr-${uid}`;
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const boxes = useMemo(() => buildBoxes(nodes), [nodes]);
  const callouts = useMemo(() => sceneForStep(step), [step]);
  const frame = useMemo(() => fitBounds(boxes, callouts), [boxes, callouts]);
  const links = useMemo(() => buildLinks(nodes), [nodes]);

  const lanes = useMemo(
    () =>
      links.flatMap(([a, b]) => {
        const ba = boxes.get(a);
        const bb = boxes.get(b);
        if (!ba || !bb) return [];
        return [{ key: laneKey(a, b), points: lanePoints(ba, bb) }];
      }),
    [links, boxes],
  );

  const route = useMemo(
    () => (flyingPacket ? expandRoute(flyingPacket.from, flyingPacket.to) : null),
    [flyingPacket],
  );

  /** Active lanes, oriented in the direction traffic actually flows. */
  const activeLanes = useMemo(() => {
    const directed = new Map<string, [NodeId, NodeId]>();
    for (const [a, b] of step.activeLinks) directed.set(laneKey(a, b), [a, b]);
    if (flyingPacket) {
      for (const [a, b] of routeLinks(flyingPacket.from, flyingPacket.to)) {
        directed.set(laneKey(a, b), [a, b]);
      }
    }
    return [...directed.entries()].flatMap(([key, [a, b]]) => {
      const ba = boxes.get(a);
      const bb = boxes.get(b);
      if (!ba || !bb) return [];
      return [{ key, points: lanePoints(ba, bb) }];
    });
  }, [step.activeLinks, flyingPacket, boxes]);

  const activeLaneKeys = useMemo(
    () => new Set(activeLanes.map((lane) => lane.key)),
    [activeLanes],
  );

  const highlight = useMemo(() => {
    const set = new Set<NodeId>(step.highlight);
    route?.forEach((id) => set.add(id));
    return set;
  }, [step.highlight, route]);

  const [progress, setProgress] = useState<{ id: string; t: number } | null>(null);
  const progressTRef = useRef(0);
  const packetT = flyingPacket && progress?.id === flyingPacket.id ? progress.t : 0;

  // Reset flight progress when the packet identity changes.
  useEffect(() => {
    progressTRef.current = 0;
    if (!flyingPacket) {
      setProgress(null);
      return;
    }
    setProgress({ id: flyingPacket.id, t: 0 });
  }, [flyingPacket?.id]);

  // Animate only while playing; pause freezes the packet mid-route.
  useEffect(() => {
    if (!flyingPacket || !route || !playing) return;
    const id = flyingPacket.id;
    let raf = 0;
    const hops = Math.max(1, route.length - 1);
    const base = flyingPacket.lost ? 900 + hops * 420 : 1200 + hops * 560;
    const dur = Math.round(base / Math.max(0.25, speed));
    const startT = progressTRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, startT + (now - start) / dur);
      progressTRef.current = t;
      setProgress({ id, t });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flyingPacket, route, speed, playing]);

  const routePoints = useMemo(() => {
    if (!route) return null;
    const pts: Pt[] = [];
    for (let i = 0; i < route.length - 1; i++) {
      const a = boxes.get(route[i]);
      const b = boxes.get(route[i + 1]);
      if (a && b) pts.push(...lanePoints(a, b));
    }
    return pts.length ? pts : null;
  }, [route, boxes]);

  const packet = useMemo(() => {
    if (!flyingPacket || !routePoints) return null;
    const progress = flyingPacket.lost ? Math.min(packetT, 0.55) : packetT;
    const pos = pointAlong(routePoints, progress);
    if (!pos) return null;
    const info = flyingPacket.info;
    const title = flyingPacket.lost
      ? `${flyingPacket.protocol} perdu`
      : flyingPacket.protocol;
    const detail =
      info && info !== title
        ? info.length > 34
          ? `${info.slice(0, 33)}…`
          : info
        : null;
    const width = Math.max(title.length, detail?.length ?? 0) * 6.2 + 20;
    return {
      x: pos[0],
      y: pos[1],
      color: KIND_COLOR[flyingPacket.kind],
      title,
      detail,
      width,
      height: detail ? 30 : 19,
      faded: Boolean(flyingPacket.lost && packetT > 0.45),
    };
  }, [flyingPacket, routePoints, packetT]);

  const clampZoom = useCallback((z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z)), []);

  const onWheel = useCallback(
    (e: ReactWheelEvent) => {
      if (e.deltaY === 0) return;
      setZoom((z) => clampZoom(z * (e.deltaY > 0 ? 0.92 : 1.08)));
    },
    [clampZoom],
  );

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    },
    [pan.x, pan.y],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const unit = Math.max(frame.w / Math.max(1, rect.width), frame.h / Math.max(1, rect.height));
      setPan({
        x: drag.panX + (e.clientX - drag.x) * unit,
        y: drag.panY + (e.clientY - drag.y) * unit,
      });
    },
    [frame.w, frame.h],
  );

  const endDrag = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const cx = frame.x + frame.w / 2;
  const cy = frame.y + frame.h / 2;
  const isDefaultView = zoom === 1 && pan.x === 0 && pan.y === 0;

  return (
    <div className="iso-stage relative h-full w-full overflow-hidden" onWheel={onWheel}>
      <svg
        className="network h-full w-full touch-none select-none"
        viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Schéma du réseau"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{ cursor: dragging ? "grabbing" : "grab" }}
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="9"
            markerHeight="9"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M 0 1 L 9 5 L 0 9 Z" className="iso-arrow" />
          </marker>
        </defs>

        <g
          transform={`translate(${cx + pan.x} ${cy + pan.y}) scale(${zoom}) translate(${-cx} ${-cy})`}
        >
          {/* Idle rails stay hidden while a live arrow occupies the same hop. */}
          <g aria-hidden>
            {lanes.map((lane) => {
              if (activeLaneKeys.has(lane.key)) return null;
              return (
                <path
                  key={lane.key}
                  d={roundedPath(lane.points)}
                  className="iso-lane"
                  fill="none"
                />
              );
            })}
          </g>

          <g aria-hidden>
            {activeLanes.map((lane) => (
              <path
                key={lane.key}
                d={roundedPath(lane.points)}
                className="iso-lane is-active"
                fill="none"
                markerEnd={`url(#${markerId})`}
              />
            ))}
          </g>

          {[...boxes.values()].map((box) => {
            const active = highlight.has(box.id);
            const dim = highlight.size > 0 && !active;
            const l = labelAnchor(box);
            return (
              <g
                key={box.id}
                className={`iso-node${active ? " is-active" : ""}`}
                opacity={dim ? 0.38 : 1}
              >
                <g transform={`translate(${box.ox} ${box.oy}) scale(${SCALE})`}>
                  <GlyphDevice kind={box.kind} active={active} />
                </g>
                <text className="iso-label-name" x={l.x} y={l.y} textAnchor={l.anchor}>
                  {box.name}
                </text>
                {box.sub && (
                  <text className="iso-label-ip" x={l.x} y={l.y + 14} textAnchor={l.anchor}>
                    {box.sub}
                  </text>
                )}
              </g>
            );
          })}

          <SceneCallouts boxes={boxes} callouts={callouts} />

          {packet && (
            <g
              transform={`translate(${packet.x} ${packet.y})`}
              opacity={packet.faded ? 0.4 : 1}
              aria-hidden
            >
              <circle className="iso-packet-halo" r={9} fill={packet.color} />
              <circle className="iso-packet-dot" r={4.5} fill={packet.color} />
              <g transform={`translate(${-packet.width / 2} ${-(packet.height + 12)})`}>
                <rect
                  className="iso-packet-pill"
                  width={packet.width}
                  height={packet.height}
                  rx={9.5}
                  fill={packet.color}
                />
                <text
                  className="iso-packet-text"
                  x={packet.width / 2}
                  y={packet.detail ? 12 : 13}
                  textAnchor="middle"
                >
                  {packet.title}
                </text>
                {packet.detail && (
                  <text
                    className="iso-packet-detail"
                    x={packet.width / 2}
                    y={24}
                    textAnchor="middle"
                  >
                    {packet.detail}
                  </text>
                )}
              </g>
              {flyingPacket?.lost && packet.faded && (
                <g stroke="#ef4444" strokeWidth={2} strokeLinecap="round">
                  <line x1={-6} y1={-6} x2={6} y2={6} />
                  <line x1={6} y1={-6} x2={-6} y2={6} />
                </g>
              )}
            </g>
          )}
        </g>
      </svg>

      <div className="iso-zoom absolute left-3 top-3 z-10 flex items-center gap-1">
        <button
          type="button"
          className="iso-zoom-btn"
          aria-label="Zoom arrière"
          onClick={() => setZoom((z) => clampZoom(z / 1.15))}
        >
          -
        </button>
        <span className="min-w-[2.75rem] text-center font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          className="iso-zoom-btn"
          aria-label="Zoom avant"
          onClick={() => setZoom((z) => clampZoom(z * 1.15))}
        >
          +
        </button>
        <button
          type="button"
          className="iso-zoom-btn iso-zoom-fit"
          aria-label="Recentrer le schéma"
          disabled={isDefaultView}
          onClick={resetView}
        >
          Recentrer
        </button>
      </div>
    </div>
  );
}
