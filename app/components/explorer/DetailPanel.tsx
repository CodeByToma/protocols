"use client";

import { formatStepTitle } from "@/lib/protocols/format";
import type { ProtocolDefinition, ProtocolStep } from "@/lib/protocols/types";

interface StepDetailsProps {
  step: ProtocolStep;
  stepIndex: number;
  stepCount: number;
}

export function StepDetails({ step, stepIndex, stepCount }: StepDetailsProps) {
  return (
    <div className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] md:gap-6">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[var(--accent)]">
          Étape {stepIndex + 1} sur {stepCount}
        </p>
        <h2 className="mt-1 break-words font-display text-lg font-semibold leading-snug text-[var(--ink-strong)]">
          {formatStepTitle(step.title)}
        </h2>
        {step.subtitle && (
          <p className="mt-0.5 break-words text-sm text-[var(--ink-muted)]">{step.subtitle}</p>
        )}
        <p className="mt-3 max-w-prose break-words text-sm leading-relaxed text-[var(--ink-soft)]">
          {step.narrative}
        </p>
      </div>

      {step.nextHop && (
        <div className="min-w-0 self-start rounded-xl bg-[var(--bg)] px-4 py-3 ring-1 ring-[var(--line-soft)]">
          <p className="text-[11px] text-[var(--ink-muted)]">Et ensuite ?</p>
          <p className="mt-1 break-words text-sm font-medium leading-snug text-[var(--ink)]">
            {step.nextHop}
          </p>
        </div>
      )}
    </div>
  );
}

export function ProtocolDetails({
  protocol,
  stacked = false,
}: {
  protocol: ProtocolDefinition;
  /** Single-column layout for narrow side panels. */
  stacked?: boolean;
}) {
  const { meta } = protocol;
  return (
    <div
      className={
        stacked
          ? "grid gap-4 px-4 py-4"
          : "grid gap-5 px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
      }
    >
      <div className="min-w-0">
        <h2 className="break-words font-display text-lg font-semibold text-[var(--ink-strong)]">
          {protocol.name}
          <span className="ml-2 font-sans text-sm font-normal text-[var(--ink-muted)]">
            {protocol.fullName}
          </span>
        </h2>
        <p className="mt-2 max-w-prose break-words text-sm leading-relaxed text-[var(--ink-soft)]">
          {protocol.summary}
        </p>
      </div>

      <dl
        className={
          stacked
            ? "grid min-w-0 grid-cols-2 content-start gap-2"
            : "grid min-w-0 grid-cols-2 content-start gap-2 sm:grid-cols-3"
        }
      >
        <MetaChip label="Couche" value={meta.layer} />
        <MetaChip label="Port" value={meta.port} />
        <MetaChip label="Transport" value={meta.transport} />
        <MetaChip label="Format" value={meta.format} />
        {meta.methods && <MetaChip label="Méthodes" value={meta.methods} />}
        <MetaChip label="Référence" value={meta.rfc} mono />
      </dl>
    </div>
  );
}

function MetaChip({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0 rounded-xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--line-soft)]">
      <dt className="text-[10px] text-[var(--ink-muted)]">{label}</dt>
      <dd
        className={`mt-0.5 break-words text-[13px] font-medium leading-snug text-[var(--ink)] ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
