"use client";

import { KIND_COLOR } from "@/lib/protocols/colors";
import { formatPacketTime } from "@/lib/protocols/format";
import type { NetworkNode, PacketEvent } from "@/lib/protocols/types";

interface PacketTableProps {
  packets: PacketEvent[];
  flyingId: string | null;
  nodes: NetworkNode[];
  /** Card list suited to a narrow side column. */
  compact?: boolean;
}

function resolveAddr(nodes: NetworkNode[], id: string) {
  const n = nodes.find((x) => x.id === id);
  return n?.subtitle ?? id;
}

export function PacketTable({
  packets,
  flyingId,
  nodes,
  compact = false,
}: PacketTableProps) {
  if (packets.length === 0) {
    return (
      <div className="grid min-h-[6rem] place-items-center px-6 py-8 text-center">
        <div>
          <p className="text-sm font-medium text-[var(--ink-soft)]">Aucun paquet pour l’instant</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--ink-muted)]">
            Appuie sur <span className="font-semibold text-[var(--accent)]">Lancer</span> ou{" "}
            <span className="font-semibold text-[var(--accent)]">Pas à pas</span> pour voir les
            échanges apparaître ici.
          </p>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <ul className="space-y-1.5 px-2 py-2">
        {packets.map((p, i) => {
          const live = p.id === flyingId;
          const color = KIND_COLOR[p.kind];
          return (
            <li
              key={p.id}
              className={`rounded-xl px-3 py-2.5 ring-1 transition ${
                live
                  ? "bg-[var(--accent-soft)] ring-[var(--accent)]/35"
                  : p.lost
                    ? "bg-[var(--bg)] ring-[var(--line-soft)] opacity-70"
                    : "bg-[var(--bg)] ring-[var(--line-soft)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1 font-mono text-[10px] font-semibold"
                  style={{
                    background: live ? color : "var(--bg-deep)",
                    color: live ? "#0b1220" : "var(--ink-muted)",
                  }}
                >
                  {i + 1}
                </span>
                <span
                  className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    background: `color-mix(in srgb, ${color} 22%, transparent)`,
                    color,
                  }}
                >
                  {p.protocol}
                </span>
                <span className="ml-auto font-mono text-[10px] text-[var(--ink-muted)]">
                  {formatPacketTime(p.time)}
                </span>
              </div>
              <p
                className={`mt-1.5 text-xs leading-snug ${
                  p.lost
                    ? "text-[var(--ink-muted)] line-through decoration-[var(--danger)]/40"
                    : "text-[var(--ink-strong)]"
                }`}
              >
                {p.info}
              </p>
              <p className="mt-1 font-mono text-[10px] text-[var(--ink-muted)]">
                {resolveAddr(nodes, p.from)}
                <span className="mx-1 text-[var(--line)]">→</span>
                {resolveAddr(nodes, p.to)}
                <span className="ml-2">{p.size}</span>
              </p>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-[var(--panel)]">
            <tr className="border-b border-[var(--line-soft)] text-left text-[11px] text-[var(--ink-muted)]">
              <th className="whitespace-nowrap px-4 py-2 font-medium">N°</th>
              <th className="whitespace-nowrap px-2 py-2 font-medium">Temps</th>
              <th className="whitespace-nowrap px-2 py-2 font-medium">Source</th>
              <th className="whitespace-nowrap px-2 py-2 font-medium">Destination</th>
              <th className="whitespace-nowrap px-2 py-2 font-medium">Protocole</th>
              <th className="w-full px-2 py-2 font-medium">Info</th>
              <th className="whitespace-nowrap px-4 py-2 font-medium">Taille</th>
            </tr>
          </thead>
          <tbody>
            {packets.map((p, i) => {
              const live = p.id === flyingId;
              const color = KIND_COLOR[p.kind];
              return (
                <tr
                  key={p.id}
                  className={`border-b border-[var(--line-soft)] transition ${
                    live
                      ? "bg-[var(--accent-soft)] text-[var(--ink-strong)]"
                      : p.lost
                        ? "text-[var(--ink-muted)] line-through decoration-[var(--danger)]/40"
                        : "text-[var(--ink-soft)] hover:bg-[var(--accent-soft)]/60"
                  }`}
                >
                  <td className="px-4 py-1.5">
                    <span
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1 font-mono text-[10px]"
                      style={{
                        background: live ? color : "var(--bg-deep)",
                        color: live ? "#0b1220" : undefined,
                      }}
                    >
                      {i + 1}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 font-mono text-xs">
                    {formatPacketTime(p.time)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 font-mono text-xs">
                    {resolveAddr(nodes, p.from)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 font-mono text-xs">
                    {resolveAddr(nodes, p.to)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5">
                    <span
                      className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                      style={{
                        background: `color-mix(in srgb, ${color} 22%, transparent)`,
                        color,
                      }}
                    >
                      {p.protocol}
                    </span>
                  </td>
                  <td className="max-w-0 truncate px-2 py-1.5 text-xs" title={p.info}>
                    {p.info}
                  </td>
                  <td className="whitespace-nowrap px-4 py-1.5 font-mono text-xs text-[var(--ink-muted)]">
                    {p.size}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
