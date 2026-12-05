"use client";

import { useEffect, useMemo } from "react";
import { KIND_COLOR } from "@/lib/protocols/colors";
import { DetailPanel } from "./DetailPanel";
import { NetworkScene } from "./NetworkScene";
import { PacketTable } from "./PacketTable";
import { PlaybackBar } from "./PlaybackBar";
import { ProtocolSidebar } from "./ProtocolSidebar";
import { SequenceView } from "./SequenceView";
import { useExplorer } from "./useExplorer";

const DEFAULT_LEGEND = [
  { color: KIND_COLOR.dns, label: "DNS" },
  { color: KIND_COLOR.tcp, label: "TCP" },
  { color: KIND_COLOR.http, label: "Requête" },
  { color: KIND_COLOR.data, label: "Réponse" },
];

export function ExplorerShell() {
  const ex = useExplorer();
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
      <header className="relative z-20 flex flex-wrap items-center gap-3 border-b border-[var(--line)] bg-[var(--panel)] px-4 py-3 shadow-[0_1px_0_rgba(200,214,236,0.8)]">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded border border-[var(--line)] bg-white transition hover:bg-[var(--accent-soft)] lg:hidden"
          aria-label="Ouvrir les protocoles"
        >
          <span className="flex flex-col gap-1">
            <span className="block h-px w-4 bg-[var(--ink)]" />
            <span className="block h-px w-4 bg-[var(--ink)]" />
            <span className="block h-px w-3 bg-[var(--ink)]" />
          </span>
        </button>

        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-12 items-center justify-center">
            <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--accent)]" />
            <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r-2 border-t-2 border-[var(--accent)]" />
            <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent)]" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--accent)]" />
            <span className="h-6 w-6 rotate-45 border border-[var(--accent)] bg-[var(--accent-soft)]" />
          </div>
          <div>
            <h1 className="font-display text-sm font-extrabold tracking-[0.2em] text-[var(--ink-strong)] sm:text-[15px]">
              PROTOCOLS
            </h1>
            <p className="font-mono text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">
              CodeByToma · voir Internet bouger
            </p>
          </div>
        </div>

        <div className="mx-2 hidden min-w-0 flex-1 items-center gap-6 md:flex lg:mx-6">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[var(--ink-soft)]">
              MAINTENANT
            </p>
            <p className="truncate font-display text-sm font-extrabold text-[var(--ink-strong)]">
              {ex.protocol.name}
              <span className="ml-2 font-mono text-[10px] font-semibold text-[var(--ink-muted)]">
                {ex.step.title}
              </span>
            </p>
            <div className="mt-1.5 flex items-center gap-1">
              {stepDots.map((d, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    d.active
                      ? "w-5 bg-[var(--accent)]"
                      : d.done
                        ? "w-3 bg-[var(--good)]"
                        : "w-3 bg-[var(--bg-deep)]"
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-[10px] text-[var(--ink-muted)]">
                {ex.stepIndex + 1}/{ex.protocol.steps.length}
              </span>
            </div>
          </div>

          <div className="hidden shrink-0 xl:block">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[var(--ink-soft)]">
              COUCHE OSI
            </p>
            <div className="mt-1.5 flex gap-1">
              {Array.from({ length: 7 }, (_, i) => {
                const layer = i + 1;
                const on = layer === osi;
                return (
                  <span
                    key={layer}
                    className={`grid h-6 w-7 place-items-center rounded border font-mono text-[10px] font-bold ${
                      on
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--line)] bg-white text-[var(--ink-muted)]"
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
          <a
            href="https://codebytoma.fr"
            className="rounded border border-[var(--line)] bg-white px-3 py-2 font-mono text-[10px] font-bold tracking-wider text-[var(--ink-soft)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            codebytoma.fr
          </a>
        </div>
      </header>

      {/* workspace: sidebar | (sim + packets) | overview */}
      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)_minmax(180px,32%)] gap-0 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_22rem] 2xl:grid-cols-[22rem_minmax(0,1fr)_26rem]">
        <div className="relative hidden min-h-0 border-r border-[var(--line)] bg-[var(--panel)] lg:row-span-2 lg:block">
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

        <main className="relative flex min-h-0 min-w-0 flex-col border-b border-[var(--line)] bg-[var(--panel)] xl:border-b-0">
          <div className="flex items-center gap-2 border-b border-[var(--line-soft)] px-4 py-2">
            {(
              [
                ["network", "RÉSEAU"],
                ["sequence", "SÉQUENCE"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => ex.setView(id)}
                className={`rounded px-3 py-1.5 font-display text-xs font-extrabold tracking-[0.14em] transition ${
                  ex.view === id
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--ink-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            ))}

            <div className="ml-auto flex flex-wrap items-center gap-3 font-mono text-[10px] font-semibold text-[var(--ink-soft)]">
              {legend.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: item.color }}
                  />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="relative min-h-0 flex-1 bg-[linear-gradient(180deg,#f8fbff_0%,#eef3fb_100%)]">
            {ex.view === "network" ? (
              <NetworkScene
                nodes={ex.protocol.nodes}
                step={ex.step}
                flyingPacket={ex.flyingPacket}
              />
            ) : (
              <SequenceView
                protocol={ex.protocol}
                stepIndex={ex.stepIndex}
                onSelectStep={ex.goToStep}
              />
            )}
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center">
            <div className="pointer-events-auto">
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
          </div>
        </main>

        <aside className="hidden min-h-0 border-l border-[var(--line)] bg-[var(--panel)] xl:row-span-2 xl:flex xl:flex-col">
          <div className="min-h-0 flex-1 overflow-hidden">
            <DetailPanel protocol={ex.protocol} step={ex.step} />
          </div>
        </aside>

        <section className="min-h-0 border-t border-[var(--line)] bg-[var(--panel)] xl:col-start-2">
          <PacketTable
            packets={ex.visiblePackets}
            flyingId={ex.flyingPacket?.id ?? null}
            nodes={ex.protocol.nodes}
            legend={legend}
          />
        </section>

        <section className="border-t border-[var(--line)] bg-[var(--panel)] xl:hidden">
          <div className="max-h-32 overflow-y-auto px-4 py-3">
            <p className="font-display text-sm font-extrabold text-[var(--accent)]">
              {ex.step.title}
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
