"use client";

import type { LegendItem, NetworkNode, PacketEvent } from "@/lib/protocols/types";

interface PacketTableProps {
  packets: PacketEvent[];
  flyingId: string | null;
  nodes: NetworkNode[];
  legend: LegendItem[];
}

function resolveAddr(nodes: NetworkNode[], id: string) {
  const n = nodes.find((x) => x.id === id);
  return n?.subtitle ?? id;
}

export function PacketTable({
  packets,
  flyingId,
  nodes,
  legend,
}: PacketTableProps) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--panel)]">
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--line-soft)] px-4 py-2">
        <p className="font-display text-sm font-extrabold tracking-[0.08em] text-[var(--ink-strong)]">
          FLUX DE PAQUETS
        </p>
        <div className="flex flex-wrap gap-3 font-mono text-[10px] font-semibold text-[var(--ink-soft)]">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse font-mono text-[12px]">
          <thead className="sticky top-0 bg-[var(--panel)]">
            <tr className="border-b border-[var(--line-soft)] text-left text-[var(--ink-soft)]">
              <th className="px-3 py-1.5 font-extrabold">N°</th>
              <th className="px-2 py-1.5 font-extrabold">TEMPS</th>
              <th className="px-2 py-1.5 font-extrabold">SOURCE</th>
              <th className="px-2 py-1.5 font-extrabold">DEST</th>
              <th className="px-2 py-1.5 font-extrabold">PROTO</th>
              <th className="px-2 py-1.5 font-extrabold">INFO</th>
              <th className="px-3 py-1.5 font-extrabold">TAILLE</th>
            </tr>
          </thead>
          <tbody>
            {packets.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-6 text-center text-[var(--ink-muted)]"
                >
                  Aucun paquet sur le fil pour l’instant.
                </td>
              </tr>
            ) : (
              packets.map((p, i) => {
                const live = p.id === flyingId;
                return (
                  <tr
                    key={p.id}
                    className={`border-b border-[var(--line-soft)] transition ${
                      live
                        ? "bg-[var(--accent-soft)] text-[var(--ink-strong)]"
                        : p.lost
                          ? "text-[var(--ink-muted)] line-through decoration-[var(--danger)]/40"
                          : "text-[var(--ink-soft)] hover:bg-[#f4f7fd]"
                    }`}
                  >
                    <td className="px-3 py-1.5">
                      <span
                        className={`inline-grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold text-white ${
                          live ? "bg-[var(--accent)]" : "bg-[#9db1d9]"
                        }`}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-2 py-1.5">{p.time.toFixed(3)}s</td>
                    <td className="px-2 py-1.5">{resolveAddr(nodes, p.from)}</td>
                    <td className="px-2 py-1.5">{resolveAddr(nodes, p.to)}</td>
                    <td className="px-2 py-1.5 font-bold">{p.protocol}</td>
                    <td className="max-w-[18rem] truncate px-2 py-1.5">
                      {p.info}
                      {p.lost && (
                        <span className="ml-2 rounded border border-[var(--danger)]/30 px-1 text-[9px] text-[var(--danger)] no-underline">
                          LOST
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-1.5">{p.size}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
