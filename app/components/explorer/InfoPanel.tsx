"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { formatStepTitle } from "@/lib/protocols/format";
import type {
  NetworkNode,
  PacketEvent,
  ProtocolDefinition,
} from "@/lib/protocols/types";
import { ProtocolDetails } from "./DetailPanel";
import { PacketTable } from "./PacketTable";

type TabId = "step" | "packets" | "protocol";

interface InfoPanelProps {
  protocol: ProtocolDefinition;
  stepIndex: number;
  packets: PacketEvent[];
  flyingId: string | null;
  nodes: NetworkNode[];
  playing: boolean;
  onSelectStep: (index: number) => void;
}

export function InfoPanel({
  protocol,
  stepIndex,
  packets,
  flyingId,
  nodes,
  playing,
  onSelectStep,
}: InfoPanelProps) {
  const [tab, setTab] = useState<TabId>("step");
  const baseId = useId();
  const activeStepRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    activeStepRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [stepIndex]);

  const tabs: Array<{ id: TabId; label: string; badge?: ReactNode }> = [
    { id: "step", label: "Étapes" },
    {
      id: "packets",
      label: "Paquets",
      badge: (
        <span
          className={`rounded-full px-1.5 py-px font-mono text-[10px] tabular-nums ${
            flyingId
              ? "bg-[var(--accent)] text-[var(--panel)]"
              : "bg-[var(--bg-deep)] text-[var(--ink-soft)]"
          }`}
        >
          {packets.length}
        </span>
      ),
    },
    { id: "protocol", label: "Fiche" },
  ];

  return (
    <section className="shell-card flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--line-soft)] px-4 py-4">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Scénario
          </p>
          <p className="font-display text-lg font-semibold text-[var(--ink-strong)]">
            {protocol.name}
          </p>
          <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
            {protocol.steps.length} étapes · L{protocol.meta.osi}
          </p>
        </div>
        {playing && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)] ring-1 ring-[var(--accent)]/25">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </span>
            En cours
          </span>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Informations"
        className="flex shrink-0 items-center gap-4 overflow-x-auto border-b border-[var(--line-soft)] px-4"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`${baseId}-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`${baseId}-panel`}
            onClick={() => setTab(t.id)}
            className="tab-btn shrink-0"
          >
            {t.label}
            {t.badge}
          </button>
        ))}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${tab}`}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {tab === "step" && (
          <div className="flex flex-col">
            <ol className="space-y-1 px-2 py-2">
              {protocol.steps.map((s, i) => {
                const active = i === stepIndex;
                const done = i < stepIndex;
                return (
                  <li key={s.id} ref={active ? activeStepRef : null}>
                    <button
                      type="button"
                      onClick={() => onSelectStep(i)}
                      aria-current={active ? "step" : undefined}
                      className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? playing
                            ? "border border-[var(--accent)]/40 bg-[var(--accent-soft)] shadow-[0_0_0_1px_var(--accent)]/10"
                            : "border border-[var(--accent)]/30 bg-[var(--accent-soft)]"
                          : "border border-transparent hover:bg-[var(--bg)]"
                      }`}
                    >
                      <span className="inline-flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-[var(--panel)] ${
                            active
                              ? "bg-[var(--accent)]"
                              : done
                                ? "bg-[var(--good)]"
                                : "bg-[var(--ink-muted)]"
                          }`}
                        >
                          {i + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium leading-snug text-[var(--ink-strong)]">
                            {formatStepTitle(s.title)}
                          </span>
                          {s.subtitle && (
                            <span className="mt-0.5 block text-[11px] leading-snug text-[var(--ink-muted)]">
                              {s.subtitle}
                            </span>
                          )}
                        </span>
                      </span>

                      {active && (
                        <div className="mt-3 border-t border-[var(--line-soft)] pt-3">
                          <p className="text-[11px] font-medium text-[var(--accent)]">
                            Étape {i + 1} sur {protocol.steps.length}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                            {s.narrative}
                          </p>
                          {s.nextHop && (
                            <div className="mt-3 rounded-lg bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--line-soft)]">
                              <p className="text-[10px] text-[var(--ink-muted)]">Et ensuite ?</p>
                              <p className="mt-1 text-xs font-medium leading-snug text-[var(--ink)]">
                                {s.nextHop}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {tab === "packets" && (
          <PacketTable packets={packets} flyingId={flyingId} nodes={nodes} compact />
        )}
        {tab === "protocol" && <ProtocolDetails protocol={protocol} stacked />}
      </div>
    </section>
  );
}
