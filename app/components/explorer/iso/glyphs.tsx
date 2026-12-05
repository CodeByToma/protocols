"use client";

/**
 * Solid isometric devices — chunky finished silhouettes with edge ports.
 */

type Pt = [number, number];

const SX = 0.866;
const SY = 0.5;

function iso(x: number, y: number, z = 0): Pt {
  return [(x - y) * SX, (x + y) * SY - z];
}

function Poly({ pts, className }: { pts: Pt[]; className: string }) {
  return (
    <polygon
      className={className}
      points={pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ")}
    />
  );
}

function Box({
  x,
  y,
  z,
  w,
  d,
  h,
  top,
  left,
  right,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  top: string;
  left: string;
  right: string;
}) {
  const p = (dx: number, dy: number, dz: number) => iso(x + dx, y + dy, z + dz);
  return (
    <g>
      <Poly className={left} pts={[p(0, 0, 0), p(0, 0, h), p(0, d, h), p(0, d, 0)]} />
      <Poly className={right} pts={[p(0, d, 0), p(0, d, h), p(w, d, h), p(w, d, 0)]} />
      <Poly className={top} pts={[p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)]} />
    </g>
  );
}

function Shadow({ x, y, w, d }: { x: number; y: number; w: number; d: number }) {
  return (
    <Poly
      className="glyph-shadow"
      pts={[
        iso(x, y, 0),
        iso(x + w, y, 0),
        iso(x + w + 0.22, y + d + 0.14, 0),
        iso(x - 0.1, y + d + 0.12, 0),
      ]}
    />
  );
}

export type GlyphKind = "laptop" | "router" | "cloud" | "dns" | "server";

export interface GlyphBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** Visible silhouette of each glyph in local units (shadow excluded). */
export const GLYPH_BOUNDS: Record<GlyphKind, GlyphBounds> = {
  laptop: { minX: -1.39, maxX: 2.08, minY: -1.71, maxY: 2.0 },
  router: { minX: -1.3, maxX: 2.17, minY: -1.72, maxY: 2.0 },
  cloud: { minX: -0.91, maxX: 1.08, minY: -0.93, maxY: 1.68 },
  dns: { minX: -1.26, maxX: 1.47, minY: -1.5, maxY: 1.58 },
  server: { minX: -1.39, maxX: 1.6, minY: -2.55, maxY: 1.73 },
};

export function glyphKind(kind: string): GlyphKind {
  switch (kind) {
    case "router":
      return "router";
    case "cloud":
      return "cloud";
    case "dns":
    case "broker":
      return "dns";
    case "server":
      return "server";
    default:
      return "laptop";
  }
}

export function GlyphLaptop({ active }: { active?: boolean }) {
  return (
    <g className={`glyph${active ? " is-active" : ""}`}>
      <Shadow x={0} y={0} w={2.4} d={1.6} />
      <Box x={0} y={0} z={0} w={2.4} d={1.6} h={0.22} top="glyph-top" left="glyph-left" right="glyph-right" />
      <Box x={0.12} y={0.12} z={0.22} w={2.16} d={1.36} h={0.08} top="glyph-deck" left="glyph-left" right="glyph-right" />
      <Box x={0.08} y={0.02} z={0.3} w={2.24} d={0.1} h={0.1} top="glyph-top" left="glyph-left" right="glyph-right" />
      <Poly
        className="glyph-screen-back"
        pts={[iso(0.1, 0.04, 0.35), iso(2.3, 0.04, 0.35), iso(2.3, 0.04, 1.78), iso(0.1, 0.04, 1.78)]}
      />
      <Poly
        className="glyph-screen"
        pts={[iso(0.26, 0.06, 0.48), iso(2.14, 0.06, 0.48), iso(2.14, 0.06, 1.64), iso(0.26, 0.06, 1.64)]}
      />
      {[0.7, 0.95, 1.2, 1.42].map((z) => {
        const a = iso(0.42, 0.07, z);
        const b = iso(1.95, 0.07, z);
        return <line key={z} className="glyph-line" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
      })}
    </g>
  );
}

export function GlyphRouter({ active }: { active?: boolean }) {
  return (
    <g className={`glyph${active ? " is-active" : ""}`}>
      <Shadow x={0} y={0} w={2.5} d={1.5} />
      <Box x={0} y={0} z={0} w={2.5} d={1.5} h={0.78} top="glyph-top" left="glyph-left" right="glyph-right" />
      <Box x={0.12} y={1.32} z={0.12} w={2.26} d={0.14} h={0.52} top="glyph-deck" left="glyph-left" right="glyph-right" />
      {[0.35, 0.75, 1.15, 1.55, 1.95].map((x) => (
        <Box
          key={x}
          x={x}
          y={1.36}
          z={0.2}
          w={0.28}
          d={0.1}
          h={0.32}
          top="glyph-port"
          left="glyph-port"
          right="glyph-port-deep"
        />
      ))}
      {[0.5, 1.0, 1.5].map((x) => {
        const p = iso(x, 0.28, 0.82);
        return <circle key={x} className="glyph-led" cx={p[0]} cy={p[1]} r={0.09} />;
      })}
      {[0.55, 1.95].map((x) => {
        const base = iso(x, 0.38, 0.78);
        const tip = iso(x, 0.38, 2.05);
        return (
          <g key={x}>
            <line className="glyph-antenna" x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} />
            <circle className="glyph-antenna-tip" cx={tip[0]} cy={tip[1]} r={0.13} />
          </g>
        );
      })}
    </g>
  );
}

/** Classic WWW globe — the Internet mark people recognize. */
export function GlyphCloud({ active }: { active?: boolean }) {
  const [cx, cy] = iso(1.15, 1.05, 1.05);
  const r = 0.98;
  return (
    <g className={`glyph glyph-globe-mark${active ? " is-active" : ""}`}>
      <Shadow x={0.2} y={0.4} w={1.9} d={1.3} />
      <Box x={0.45} y={0.6} z={0} w={1.4} d={0.9} h={0.22} top="glyph-deck" left="glyph-left" right="glyph-right" />
      <Box x={0.8} y={0.8} z={0.22} w={0.7} d={0.5} h={0.28} top="glyph-top" left="glyph-left" right="glyph-right" />
      <circle className="glyph-globe-fill" cx={cx} cy={cy} r={r} />
      <circle className="glyph-globe-rim" cx={cx} cy={cy} r={r} />
      {[-0.52, -0.18, 0.18, 0.52].map((oy) => (
        <ellipse
          key={oy}
          className="glyph-globe-grid"
          cx={cx}
          cy={cy + oy * r * 0.8}
          rx={Math.sqrt(Math.max(0.1, 1 - oy * oy)) * r * 0.96}
          ry={0.12 * r}
        />
      ))}
      <ellipse className="glyph-globe-grid" cx={cx} cy={cy} rx={r * 0.38} ry={r * 0.96} />
      <ellipse className="glyph-globe-grid" cx={cx} cy={cy} rx={r * 0.72} ry={r * 0.96} />
      <line className="glyph-globe-grid" x1={cx} y1={cy - r} x2={cx} y2={cy + r} />
      <ellipse
        className="glyph-globe-shine"
        cx={cx - r * 0.32}
        cy={cy - r * 0.36}
        rx={r * 0.22}
        ry={r * 0.13}
      />
    </g>
  );
}

export function GlyphDns({ active }: { active?: boolean }) {
  return (
    <g className={`glyph${active ? " is-active" : ""}`}>
      <Shadow x={0} y={0} w={1.7} d={1.45} />
      {/* Flush stacked trays — no air gap between shelves */}
      {[0, 0.5, 1.0].map((z, i) => (
        <g key={z}>
          <Box
            x={0}
            y={0}
            z={z}
            w={1.7}
            d={1.45}
            h={0.5}
            top={i === 2 ? "glyph-top-accent" : "glyph-top"}
            left="glyph-left"
            right="glyph-right"
          />
          <Box
            x={0.14}
            y={1.26}
            z={z + 0.12}
            w={1.22}
            d={0.14}
            h={0.26}
            top="glyph-bay"
            left="glyph-bay"
            right="glyph-bay-deep"
          />
          {[0.35, 0.65, 0.95, 1.25].map((x) => {
            const a = iso(x, 1.34, z + 0.16);
            const b = iso(x, 1.34, z + 0.34);
            return <line key={x} className="glyph-vent" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
          })}
        </g>
      ))}
      {(() => {
        const p = iso(1.4, 0.22, 1.35);
        return <circle className="glyph-led" cx={p[0]} cy={p[1]} r={0.09} />;
      })()}
    </g>
  );
}

export function GlyphServer({ active }: { active?: boolean }) {
  return (
    <g className={`glyph${active ? " is-active" : ""}`}>
      <Shadow x={0} y={0} w={1.85} d={1.6} />
      <Box x={0} y={0} z={0} w={1.85} d={1.6} h={2.55} top="glyph-top" left="glyph-left" right="glyph-right" />
      {[0.28, 0.82, 1.36, 1.9].map((z) => (
        <g key={z}>
          <Box
            x={0.14}
            y={1.4}
            z={z}
            w={1.52}
            d={0.14}
            h={0.4}
            top="glyph-bay"
            left="glyph-bay"
            right="glyph-bay-deep"
          />
          {[0.4, 0.7, 1.0, 1.3].map((x) => {
            const a = iso(x, 1.48, z + 0.08);
            const b = iso(x, 1.48, z + 0.32);
            return (
              <line key={x} className="glyph-vent" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            );
          })}
        </g>
      ))}
      {(() => {
        const p = iso(1.52, 0.22, 2.25);
        return <circle className="glyph-led" cx={p[0]} cy={p[1]} r={0.09} />;
      })()}
    </g>
  );
}

export function GlyphDevice({ kind, active }: { kind: string; active?: boolean }) {
  switch (glyphKind(kind)) {
    case "router":
      return <GlyphRouter active={active} />;
    case "cloud":
      return <GlyphCloud active={active} />;
    case "dns":
      return <GlyphDns active={active} />;
    case "server":
      return <GlyphServer active={active} />;
    default:
      return <GlyphLaptop active={active} />;
  }
}

export { iso };
