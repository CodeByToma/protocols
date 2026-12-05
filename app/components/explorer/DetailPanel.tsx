"use client";

import type { ProtocolDefinition, ProtocolStep } from "@/lib/protocols/types";

interface DetailPanelProps {
  protocol: ProtocolDefinition;
  step: ProtocolStep;
}

export function DetailPanel({ protocol, step }: DetailPanelProps) {
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <section>
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[var(--ink-muted)]">
          APERÇU PROTOCOLE
        </p>
        <div className="mt-2 flex items-center gap-2">
          <h2 className="font-display text-3xl font-extrabold tracking-wide text-[var(--ink-strong)]">
            {protocol.name}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded bg-[#d8f5e8] px-2 py-1 font-mono text-[10px] font-bold text-[var(--good)]">
            <span className="h-2 w-2 rounded-full bg-[var(--good)]" />
            ACTIF
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">{protocol.fullName}</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
          {protocol.summary}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[var(--line-soft)] pt-3 font-mono text-[11px]">
          <div>
            <dt className="font-bold text-[var(--ink)]">COUCHE</dt>
            <dd className="text-[var(--ink-soft)]">{protocol.meta.layer}</dd>
          </div>
          <div>
            <dt className="font-bold text-[var(--ink)]">PORT</dt>
            <dd className="text-[var(--ink-soft)]">{protocol.meta.port}</dd>
          </div>
          <div>
            <dt className="font-bold text-[var(--ink)]">TRANSPORT</dt>
            <dd className="text-[var(--ink-soft)]">{protocol.meta.transport}</dd>
          </div>
          <div>
            <dt className="font-bold text-[var(--ink)]">FORMAT</dt>
            <dd className="text-[var(--ink-soft)]">{protocol.meta.format}</dd>
          </div>
          {protocol.meta.methods && (
            <div className="col-span-2">
              <dt className="font-bold text-[var(--ink)]">MÉTHODES</dt>
              <dd className="text-[var(--ink-soft)]">{protocol.meta.methods}</dd>
            </div>
          )}
          <div className="col-span-2">
            <dt className="font-bold text-[var(--ink)]">RÉF.</dt>
            <dd className="text-[var(--ink-soft)]">{protocol.meta.rfc}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded border border-[var(--line)] bg-[#f8fbff] p-3">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[var(--accent)]">
          ÉTAPE COURANTE
        </p>
        <h3 className="mt-2 font-display text-xl font-extrabold tracking-wide text-[var(--ink-strong)]">
          {step.title}
        </h3>
        <p className="mt-0.5 text-sm text-[var(--ink-soft)]">{step.subtitle}</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
          {step.narrative}
        </p>
        {step.nextHop && (
          <p className="mt-3 border-t border-[var(--line-soft)] pt-2 font-mono text-[11px] text-[var(--ink-muted)]">
            PROCHAIN HOP ·{" "}
            <span className="font-bold text-[var(--ink)]">{step.nextHop}</span>
          </p>
        )}
      </section>
    </div>
  );
}
