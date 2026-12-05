"use client";

import { CATEGORY_LABELS } from "@/lib/protocols/catalog";
import { formatStepTitle } from "@/lib/protocols/format";
import type { ProtocolDefinition } from "@/lib/protocols/types";

interface ProtocolSidebarProps {
  open: boolean;
  permanent?: boolean;
  onClose: () => void;
  protocols: ProtocolDefinition[];
  activeId: string;
  stepIndex: number;
  search: string;
  onSearch: (v: string) => void;
  onSelectProtocol: (id: string) => void;
  onSelectStep: (index: number) => void;
  activeProtocol: ProtocolDefinition;
}

export function ProtocolSidebar({
  open,
  permanent = false,
  onClose,
  protocols,
  activeId,
  stepIndex,
  search,
  onSearch,
  onSelectProtocol,
  onSelectStep,
  activeProtocol,
}: ProtocolSidebarProps) {
  if (!open) return null;

  return (
    <aside
      className={
        permanent
          ? "flex h-full w-full flex-col"
          : "absolute inset-y-0 left-0 z-30 flex w-[min(100%,22rem)] flex-col rounded-r-2xl bg-[var(--panel)] shadow-[var(--shadow)]"
      }
    >
      <div className="flex items-center justify-between border-b border-[var(--line-soft)] px-4 py-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Catalogue
          </p>
          <p className="font-display text-lg font-semibold text-[var(--ink-strong)]">
            Protocoles
          </p>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            {protocols.length} scénarios
          </p>
        </div>
        {!permanent && (
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[var(--line)] px-2 py-1 font-mono text-xs text-[var(--ink-soft)] transition hover:bg-[var(--accent-soft)]"
            aria-label="Fermer la liste"
          >
            ESC
          </button>
        )}
      </div>

      <div className="border-b border-[var(--line-soft)] px-3 py-2">
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Rechercher un protocole…"
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)]"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {protocols.map((p) => {
          const expanded = p.id === activeId;
          return (
            <div key={p.id} className="mb-1">
              <button
                type="button"
                onClick={() => onSelectProtocol(p.id)}
                className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                  expanded
                    ? "border border-[var(--accent)]/30 bg-[var(--accent-soft)]"
                    : "border border-transparent hover:bg-[var(--bg)]"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-6 min-w-10 items-center justify-center rounded-md px-1.5 font-mono text-[10px] font-medium ${
                    expanded
                      ? "bg-[var(--accent)] text-[var(--panel)]"
                      : "bg-[var(--bg-deep)] text-[var(--ink-muted)]"
                  }`}
                >
                  {p.name}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block break-words text-sm font-medium leading-snug text-[var(--ink-strong)]">
                    {p.fullName}
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                    {CATEGORY_LABELS[p.category]} · L{p.meta.osi}
                  </span>
                </span>
              </button>

              {expanded && (
                <ol className="mb-2 ml-3 border-l border-[var(--line)] pl-3">
                  {activeProtocol.steps.map((step, i) => {
                    const active = i === stepIndex;
                    const done = i < stepIndex;
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => onSelectStep(i)}
                          className={`w-full rounded-lg px-2 py-1.5 text-left transition ${
                            active
                              ? "bg-[var(--accent-soft)]"
                              : "hover:bg-[var(--bg)]"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`inline-grid h-5 w-5 place-items-center rounded-full text-[10px] font-semibold text-[var(--panel)] ${
                                active
                                  ? "bg-[var(--accent)]"
                                  : done
                                    ? "bg-[var(--good)]"
                                    : "bg-[var(--ink-muted)]"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span className="text-xs font-medium text-[var(--ink-strong)]">
                              {formatStepTitle(step.title)}
                            </span>
                          </span>
                          <span className="mt-0.5 block pl-7 text-[11px] text-[var(--ink-muted)]">
                            {step.subtitle}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
