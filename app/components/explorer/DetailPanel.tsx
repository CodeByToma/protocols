"use client";

import { formatStepTitle } from "@/lib/protocols/format";
import type { ProtocolDefinition, ProtocolStep } from "@/lib/protocols/types";

interface DetailPanelProps {
  protocol: ProtocolDefinition;
  step: ProtocolStep;
}

export function DetailPanel({ protocol, step }: DetailPanelProps) {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <section>
        <p className="text-xs text-[var(--ink-muted)]">Aperçu</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h2 className="font-display text-3xl font-semibold text-[var(--ink-strong)]">
            {protocol.name}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-soft)] px-2 py-1 text-xs font-medium text-[var(--accent)]">
            Actif
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">{protocol.fullName}</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
          {protocol.summary}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[var(--line-soft)] pt-3 text-sm">
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Couche</dt>
            <dd className="font-medium text-[var(--ink)]">{protocol.meta.layer}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Port</dt>
            <dd className="font-medium text-[var(--ink)]">{protocol.meta.port}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Transport</dt>
            <dd className="font-medium text-[var(--ink)]">
              {protocol.meta.transport}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Format</dt>
            <dd className="font-medium text-[var(--ink)]">{protocol.meta.format}</dd>
          </div>
          {protocol.meta.methods && (
            <div className="col-span-2">
              <dt className="text-xs text-[var(--ink-muted)]">Méthodes</dt>
              <dd className="font-medium text-[var(--ink)]">
                {protocol.meta.methods}
              </dd>
            </div>
          )}
          <div className="col-span-2">
            <dt className="text-xs text-[var(--ink-muted)]">Référence</dt>
            <dd className="font-mono text-xs text-[var(--ink-soft)]">
              {protocol.meta.rfc}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
        <p className="text-xs text-[var(--accent)]">Étape en cours</p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink-strong)]">
          {formatStepTitle(step.title)}
        </h3>
        <p className="mt-0.5 text-sm text-[var(--ink-soft)]">{step.subtitle}</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
          {step.narrative}
        </p>
        {step.nextHop && (
          <p className="mt-3 border-t border-[var(--line-soft)] pt-2 text-sm text-[var(--ink-muted)]">
            Prochain hop ·{" "}
            <span className="font-medium text-[var(--ink)]">{step.nextHop}</span>
          </p>
        )}
      </section>
    </div>
  );
}
