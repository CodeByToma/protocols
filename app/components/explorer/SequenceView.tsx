"use client";

import { formatStepTitle } from "@/lib/protocols/format";
import type { ProtocolDefinition } from "@/lib/protocols/types";

interface SequenceViewProps {
  protocol: ProtocolDefinition;
  stepIndex: number;
  onSelectStep: (index: number) => void;
}

export function SequenceView({
  protocol,
  stepIndex,
  onSelectStep,
}: SequenceViewProps) {
  const actors = protocol.nodes.filter((n) =>
    ["client", "dns", "server", "router", "broker"].includes(n.id),
  );
  const cols = actors.length || 1;

  return (
    <div className="flex h-full flex-col overflow-auto bg-[var(--stage)] p-6">
      <div
        className="mb-4 grid gap-2 border-b border-[var(--line-soft)] pb-3"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {actors.map((n) => (
          <div key={n.id} className="text-center">
            <p className="text-sm font-semibold text-[var(--ink-strong)]">
              {n.label}
            </p>
            <p className="font-mono text-xs text-[var(--ink-muted)]">
              {n.subtitle}
            </p>
          </div>
        ))}
      </div>

      <ol className="relative flex flex-1 flex-col gap-3">
        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0">
          <div
            className="mx-auto grid h-full"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {actors.map((n) => (
              <div key={n.id} className="flex justify-center">
                <div className="h-full w-px border-l border-dashed border-[var(--line)]" />
              </div>
            ))}
          </div>
        </div>

        {protocol.steps.map((step, i) => {
          const active = i === stepIndex;
          const done = i < stepIndex;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep(i)}
              className={`relative z-10 rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--panel)] shadow-[var(--shadow)]"
                  : done
                    ? "border-[var(--line-soft)] bg-[var(--panel)]/70"
                    : "border-transparent bg-transparent hover:border-[var(--line)] hover:bg-[var(--panel)]/80"
              }`}
            >
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-semibold text-[var(--accent)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-strong)]">
                    {formatStepTitle(step.title)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    {step.subtitle}
                  </p>
                </div>
              </div>
              {step.packets.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 pl-8">
                  {step.packets.map((p) => (
                    <span
                      key={p.id}
                      className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${
                        p.lost
                          ? "border-[var(--danger)]/30 text-[var(--danger)]"
                          : "border-[var(--line)] bg-[var(--panel)] text-[var(--ink-soft)]"
                      }`}
                    >
                      {p.from}→{p.to} · {p.protocol}
                      {p.lost ? " perdu" : ""}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </ol>
    </div>
  );
}
