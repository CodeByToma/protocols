"use client";

import { useEffect, useMemo } from "react";
import { KIND_COLOR } from "@/lib/protocols/colors";
import { formatStepTitle } from "@/lib/protocols/format";
import { DetailPanel } from "./DetailPanel";
import { NetworkScene } from "./NetworkScene";
import { PacketTable } from "./PacketTable";
import { PlaybackBar } from "./PlaybackBar";
import { ProtocolSidebar } from "./ProtocolSidebar";
import { SequenceView } from "./SequenceView";
import { useTheme } from "./theme";
import { useExplorer } from "./useExplorer";

const DEFAULT_LEGEND = [
  { color: KIND_COLOR.dns, label: "DNS" },
  { color: KIND_COLOR.tcp, label: "TCP" },
  { color: KIND_COLOR.http, label: "Requête" },
  { color: KIND_COLOR.data, label: "Réponse" },
];

export function ExplorerShell() {
  const ex = useExplorer();
  const { theme, setTheme } = useTheme();
  const setSidebarOpen = ex.setSidebarOpen;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSidebarOpen]);

  const legend = ex.protocol.legend ?? DEFAULT_LEGEND;
  const osi = ex.protocol.meta.osi;

  const stepDots = useMemo(
    () =>
      ex.protocol.steps.map((_, i) => ({
        done: i < ex.stepIndex,
        active: i === ex.stepIndex,
      })),
    [ex.protocol.steps, ex.stepIndex],
  );

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-[var(--bg)] text-[var(--ink)]">
      <header className="relative z-20 flex flex-wrap items-center gap-3 px-4 py-3.5 md:px-5">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--panel)] text-[var(--ink)] shadow-[var(--shadow-soft)] transition hover:text-[var(--accent)] lg:hidden"
          aria-label="Ouvrir les protocoles"
        >
          <span className="flex flex-col gap-1">
            <span className="block h-0.5 w-4 rounded-full bg-current" />
            <span className="block h-0.5 w-4 rounded-full bg-current" />
            <span className="block h-0.5 w-3 rounded-full bg-current" />
          </span>
        </button>

        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--ink-strong)] text-[var(--panel)] shadow-[var(--shadow-soft)]">
            <BrandMark />
          </div>
          <div>
            <h1 className="font-display text-[1.35rem] font-semibold tracking-tight text-[var(--ink-strong)]">
              protocols
            </h1>
            <p className="text-[11px] tracking-wide text-[var(--ink-muted)]">
              by CodeByToma
            </p>
          </div>
        </div>

        <div className="mx-2 hidden min-w-0 flex-1 items-center gap-5 md:flex lg:mx-8">
          <div className="min-w-0 rounded-2xl bg-[var(--panel)] px-4 py-2 shadow-[var(--shadow-soft)]">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Scénario
            </p>
            <p className="truncate text-sm font-semibold text-[var(--ink-strong)]">
              {ex.protocol.name}
              <span className="ml-2 font-normal text-[var(--ink-muted)]">
                {formatStepTitle(ex.step.title)}
              </span>
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {stepDots.map((d, i) => (
                <span
                  key={i}
                  className={`h-1 rounded-full transition-all ${
                    d.active
                      ? "w-6 bg-[var(--accent)]"
                      : d.done
                        ? "w-3 bg-[var(--good)]"
                        : "w-3 bg-[var(--bg-deep)]"
                  }`}
                />
              ))}
              <span className="ml-1 font-mono text-[10px] text-[var(--ink-muted)]">
                {ex.stepIndex + 1}/{ex.protocol.steps.length}
              </span>
            </div>
          </div>

          <div className="hidden shrink-0 rounded-2xl bg-[var(--panel)] px-3 py-2 shadow-[var(--shadow-soft)] xl:block">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              OSI
            </p>
            <div className="mt-1.5 flex gap-0.5">
              {Array.from({ length: 7 }, (_, i) => {
                const layer = i + 1;
                const on = layer === osi;
                return (
                  <span
                    key={layer}
                    className={`grid h-6 w-6 place-items-center rounded-md font-mono text-[10px] font-semibold ${
                      on
                        ? "bg-[var(--accent)] text-[var(--panel)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {layer}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="grid h-9 w-9 place-items-center rounded-full bg-[var(--panel)] text-[var(--ink-soft)] shadow-[var(--shadow-soft)] transition hover:text-[var(--accent)]"
            aria-label={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
            title={theme === "dark" ? "Mode clair" : "Mode sombre"}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <a
            href="https://codebytoma.fr"
            className="rounded-full bg-[var(--ink-strong)] px-3.5 py-2 text-xs font-medium text-[var(--panel)] transition hover:bg-[var(--accent)]"
          >
            codebytoma.fr
          </a>
        </div>
      </header>

      {/* workspace with breathing room — not a flush IDE grid */}
      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)_minmax(0,20%)] gap-3 overflow-hidden p-3 pt-0 lg:grid-cols-[17.5rem_minmax(0,1fr)] xl:grid-cols-[17.5rem_minmax(0,1fr)_19rem] 2xl:grid-cols-[19rem_minmax(0,1fr)_21rem]">
        <div className="shell-card relative hidden min-h-0 overflow-hidden lg:row-span-2 lg:block">
          <ProtocolSidebar
            open
            permanent
            onClose={() => undefined}
            protocols={ex.filteredProtocols}
            activeId={ex.protocolId}
            stepIndex={ex.stepIndex}
            search={ex.search}
            onSearch={ex.setSearch}
            onSelectProtocol={ex.selectProtocol}
            onSelectStep={ex.goToStep}
            activeProtocol={ex.protocol}
          />
        </div>

        <div className="lg:hidden">
          <ProtocolSidebar
            open={ex.sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            protocols={ex.filteredProtocols}
            activeId={ex.protocolId}
            stepIndex={ex.stepIndex}
            search={ex.search}
            onSearch={ex.setSearch}
            onSelectProtocol={ex.selectProtocol}
            onSelectStep={ex.goToStep}
            activeProtocol={ex.protocol}
          />
          {ex.sidebarOpen && (
            <button
              type="button"
              className="absolute inset-0 z-20 bg-[rgba(11,43,134,0.25)]"
              aria-label="Fermer"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </div>

        <main className="shell-card relative flex min-h-0 min-w-0 flex-col overflow-hidden">
          <div className="relative min-h-0 flex-1 overflow-hidden bg-[var(--stage)]">
            {ex.view === "network" ? (
              <NetworkScene
                nodes={ex.protocol.nodes}
                step={ex.step}
                flyingPacket={ex.flyingPacket}
                speed={ex.speed}
              />
            ) : (
              <SequenceView
                protocol={ex.protocol}
                stepIndex={ex.stepIndex}
                onSelectStep={ex.goToStep}
              />
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--line-soft)] bg-[var(--panel)] px-4 py-2.5">
            <div className="flex items-center gap-4">
              <div className="flex gap-4">
                {(
                  [
                    ["network", "Réseau"],
                    ["sequence", "Séquence"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => ex.setView(id)}
                    className={`relative pb-0.5 text-xs font-semibold tracking-wide transition ${
                      ex.view === id
                        ? "text-[var(--ink-strong)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {label}
                    {ex.view === id && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[var(--accent)]" />
                    )}
                  </button>
                ))}
              </div>
              <div className="hidden items-center gap-3 text-xs text-[var(--ink-soft)] md:flex">
                {legend.map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: item.color }}
                    />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
            <PlaybackBar
              playing={ex.playing}
              speed={ex.speed}
              canBack={ex.stepIndex > 0}
              canForward={ex.stepIndex < ex.protocol.steps.length - 1}
              onTogglePlay={ex.togglePlay}
              onStep={ex.stepForward}
              onBack={ex.stepBack}
              onReset={ex.reset}
              onSpeed={ex.setSpeed}
            />
          </div>
        </main>

        <aside className="shell-card hidden min-h-0 overflow-hidden xl:row-span-2 xl:flex xl:flex-col">
          <div className="min-h-0 flex-1 overflow-hidden">
            <DetailPanel protocol={ex.protocol} step={ex.step} />
          </div>
        </aside>

        <section className="shell-card min-h-0 overflow-hidden xl:col-start-2">
          <PacketTable
            packets={ex.visiblePackets}
            flyingId={ex.flyingPacket?.id ?? null}
            nodes={ex.protocol.nodes}
            legend={legend}
          />
        </section>

        <section className="shell-card xl:hidden">
          <div className="max-h-32 overflow-y-auto px-4 py-3">
            <p className="font-display text-sm font-semibold text-[var(--accent)]">
              {formatStepTitle(ex.step.title)}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-soft)]">
              {ex.step.narrative}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function BrandMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="6" cy="12" r="2.2" fill="currentColor" />
      <circle cx="18" cy="7" r="2.2" fill="currentColor" />
      <circle cx="18" cy="17" r="2.2" fill="currentColor" />
      <path
        d="M8 12h6.5M15.2 8.2 9.5 11.2M15.2 15.8 9.5 12.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 7 7 0 1 0 20.5 14.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
