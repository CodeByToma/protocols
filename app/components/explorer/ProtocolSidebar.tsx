"use client";

import { CATEGORY_LABELS } from "@/lib/protocols/catalog";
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
          ? "flex h-full w-full flex-col bg-[var(--panel)]"
          : "absolute inset-y-0 left-0 z-30 flex w-[min(100%,22rem)] flex-col border-r border-[var(--line)] bg-[var(--panel)] shadow-[var(--shadow)]"
      }
    >
      <div className="flex items-center justify-between border-b border-[var(--line-soft)] px-4 py-3">
        <div>
          <p className="font-display text-xs font-extrabold tracking-[0.18em] text-[var(--ink-strong)]">
            PROTOCOLES
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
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
          className="w-full rounded border border-[var(--line)] bg-[#f8fbff] px-3 py-2 font-mono text-xs text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)]"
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
                className={`flex w-full items-start gap-3 rounded px-3 py-2.5 text-left transition ${
                  expanded
                    ? "border border-[var(--accent)]/25 bg-[var(--accent-soft)]"
                    : "border border-transparent hover:bg-[#f4f7fd]"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-6 min-w-10 items-center justify-center rounded border px-1.5 font-mono text-[10px] font-bold ${
                    expanded
                      ? "border-[var(--accent)] text-[var(--accent)]"
                      : "border-[var(--line)] text-[var(--ink-muted)]"
                  }`}
                >
                  {p.name}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-sm font-bold text-[var(--ink-strong)]">
                    {p.fullName}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-[var(--ink-muted)]">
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
                          className={`w-full rounded px-2 py-1.5 text-left transition ${
                            active
                              ? "bg-[var(--accent-soft)]"
                              : "hover:bg-[#f4f7fd]"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`inline-grid h-5 w-5 place-items-center rounded-full font-mono text-[10px] font-bold text-white ${
                                active
                                  ? "bg-[var(--accent)]"
                                  : done
                                    ? "bg-[var(--good)]"
                                    : "bg-[#9db1d9]"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span className="font-display text-xs font-extrabold tracking-wide text-[var(--ink-strong)]">
                              {step.title}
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
