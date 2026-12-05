"use client";

import { useId, useState, type ReactNode } from "react";
import type {
  NetworkNode,
  PacketEvent,
  ProtocolDefinition,
  ProtocolStep,
} from "@/lib/protocols/types";
import { ProtocolDetails, StepDetails } from "./DetailPanel";
import { PacketTable } from "./PacketTable";

type TabId = "step" | "packets" | "protocol";

interface InfoPanelProps {
  protocol: ProtocolDefinition;
  step: ProtocolStep;
  stepIndex: number;
  packets: PacketEvent[];
  flyingId: string | null;
  nodes: NetworkNode[];
}

export function InfoPanel({
  protocol,
  step,
  stepIndex,
  packets,
  flyingId,
  nodes,
}: InfoPanelProps) {
  const [tab, setTab] = useState<TabId>("step");
  const baseId = useId();

  const tabs: Array<{ id: TabId; label: string; badge?: ReactNode }> = [
    { id: "step", label: "Explication" },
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
    { id: "protocol", label: `Fiche ${protocol.name}` },
  ];

  return (
    <section className="shell-card flex min-h-0 flex-col">
      <div
        role="tablist"
        aria-label="Informations"
        className="flex shrink-0 items-center gap-5 overflow-x-auto border-b border-[var(--line-soft)] px-5"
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
          <StepDetails step={step} stepIndex={stepIndex} stepCount={protocol.steps.length} />
        )}
        {tab === "packets" && (
          <PacketTable packets={packets} flyingId={flyingId} nodes={nodes} />
        )}
        {tab === "protocol" && <ProtocolDetails protocol={protocol} />}
      </div>
    </section>
  );
}
