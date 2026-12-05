"use client";

import { useEffect, useMemo } from "react";
import { KIND_COLOR } from "@/lib/protocols/colors";
import { formatStepTitle } from "@/lib/protocols/format";
import { GitHubStars } from "./GitHubStars";
import { InfoPanel } from "./InfoPanel";
import { NetworkScene } from "./NetworkScene";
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

  const togglePlay = ex.togglePlay;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") setSidebarOpen(false);
      if (
        e.code === "Space" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSidebarOpen, togglePlay]);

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
    <div className="shell relative flex h-dvh flex-col overflow-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="shell-glow pointer-events-none absolute inset-x-0 top-0 h-56" aria-hidden />

      <header className="relative z-20 flex shrink-0 items-center gap-3 px-4 py-3 md:px-5">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--panel)] text-[var(--ink)] ring-1 ring-[var(--line-soft)] transition hover:text-[var(--accent)] lg:hidden"
          aria-label="Ouvrir les protocoles"
        >
          <span className="flex flex-col gap-1">
            <span className="block h-0.5 w-4 rounded-full bg-current" />
            <span className="block h-0.5 w-4 rounded-full bg-current" />
            <span className="block h-0.5 w-3 rounded-full bg-current" />
          </span>
        </button>

        <div className="flex min-w-0 items-center gap-3.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--ink-strong)] text-[var(--panel)] shadow-[var(--shadow-soft)]">
            <BrandMark />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[1.85rem] font-semibold leading-none tracking-tight text-[var(--ink-strong)] sm:text-[2.05rem]">
              Protocols
            </h1>
            <p className="mt-1.5 truncate text-xs tracking-wide text-[var(--ink-muted)]">
              by CodeByToma · voir comment Internet fonctionne
            </p>
          </div>
        </div>

        <div className="mx-auto hidden min-w-0 max-w-xl flex-1 items-center justify-center md:flex">
          <div className="flex w-full max-w-md flex-col gap-1.5 rounded-2xl bg-[var(--panel)]/90 px-4 py-2.5 ring-1 ring-[var(--line-soft)] backdrop-blur">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-sm font-semibold text-[var(--ink-strong)]">
                {ex.protocol.name}
                <span className="ml-2 font-normal text-[var(--ink-muted)]">
                  {formatStepTitle(ex.step.title)}
                </span>
              </p>
              <span className="shrink-0 font-mono text-[10px] text-[var(--ink-muted)]">
                L{osi}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {stepDots.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => ex.goToStep(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    d.active
                      ? "w-7 bg-[var(--accent)]"
                      : d.done
                        ? "w-3.5 bg-[var(--good)]/80 hover:bg-[var(--good)]"
                        : "w-3.5 bg-[var(--bg-deep)] hover:bg-[var(--ink-muted)]"
                  }`}
                  aria-label={`Aller à l’étape ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <GitHubStars />
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--panel)] text-[var(--ink-soft)] ring-1 ring-[var(--line-soft)] transition hover:text-[var(--accent)]"
            aria-label={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
            title={theme === "dark" ? "Mode clair" : "Mode sombre"}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <a
            href="https://codebytoma.fr"
            className="hidden rounded-xl bg-[var(--ink-strong)] px-3.5 py-2 text-xs font-medium text-[var(--panel)] transition hover:bg-[var(--accent)] sm:inline-flex"
          >
            codebytoma.fr
          </a>
        </div>
      </header>

      {ex.sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[rgba(15,23,42,0.4)] backdrop-blur-[2px]"
            aria-label="Fermer"
            onClick={() => setSidebarOpen(false)}
          />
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
        </div>
      )}

      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden px-3 pb-3 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="shell-card relative hidden min-h-0 lg:block">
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

        <div className="grid min-h-0 min-w-0 grid-rows-[minmax(16rem,1fr)_clamp(11rem,30vh,17rem)] gap-3">
          <main className="shell-card relative flex min-h-0 min-w-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--line-soft)] px-4 py-2.5">
              <div
                role="tablist"
                aria-label="Vue"
                className="flex items-center gap-1 rounded-full bg-[var(--bg)] p-1 ring-1 ring-[var(--line-soft)]"
              >
                {(
                  [
                    ["network", "Réseau"],
                    ["sequence", "Séquence"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={ex.view === id}
                    onClick={() => ex.setView(id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      ex.view === id
                        ? "bg-[var(--panel)] text-[var(--ink-strong)] shadow-sm ring-1 ring-[var(--line)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <ul className="ml-auto flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-soft)]">
                {legend.map((item) => (
                  <li key={item.label} className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative min-h-0 flex-1">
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

            <div className="flex shrink-0 justify-center border-t border-[var(--line-soft)] px-3 py-2.5">
              <PlaybackBar
                playing={ex.playing}
                speed={ex.speed}
                canBack={ex.stepIndex > 0}
                canForward={ex.stepIndex < ex.protocol.steps.length - 1}
                stepIndex={ex.stepIndex}
                stepCount={ex.protocol.steps.length}
                onTogglePlay={ex.togglePlay}
                onStep={ex.stepForward}
                onBack={ex.stepBack}
                onReset={ex.reset}
                onSpeed={ex.setSpeed}
              />
            </div>
          </main>

          <InfoPanel
            protocol={ex.protocol}
            step={ex.step}
            stepIndex={ex.stepIndex}
            packets={ex.visiblePackets}
            flyingId={ex.flyingPacket?.id ?? null}
            nodes={ex.protocol.nodes}
          />
        </div>
      </div>
    </div>
  );
}

function BrandMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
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
