"use client";

import type { Speed } from "./useExplorer";

interface PlaybackBarProps {
  playing: boolean;
  speed: Speed;
  canBack: boolean;
  canForward: boolean;
  stepIndex: number;
  stepCount: number;
  onTogglePlay: () => void;
  onStep: () => void;
  onBack: () => void;
  onReset: () => void;
  onSpeed: (s: Speed) => void;
}

const SPEEDS: Speed[] = [0.5, 1, 1.5, 2];

export function PlaybackBar({
  playing,
  speed,
  canBack,
  canForward,
  stepIndex,
  stepCount,
  onTogglePlay,
  onStep,
  onBack,
  onReset,
  onSpeed,
}: PlaybackBarProps) {
  return (
    <div className="transport flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 rounded-full bg-[var(--bg)]/80 p-1 ring-1 ring-[var(--line-soft)]">
        <button
          type="button"
          onClick={onBack}
          disabled={!canBack}
          className="transport-icon"
          aria-label="Étape précédente"
        >
          <PrevIcon />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          className="transport-play"
          aria-label={playing ? "Pause" : "Lancer"}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
          <span className="hidden sm:inline">{playing ? "Pause" : "Lancer"}</span>
        </button>
        <button
          type="button"
          onClick={onStep}
          disabled={!canForward}
          className="transport-chip"
        >
          Pas à pas
        </button>
        <button
          type="button"
          onClick={onReset}
          className="transport-icon"
          aria-label="Réinitialiser"
          title="Réinitialiser"
        >
          <ResetIcon />
        </button>
      </div>

      <label className="relative">
        <span className="sr-only">Vitesse</span>
        <select
          value={speed}
          onChange={(e) => onSpeed(Number(e.target.value) as Speed)}
          className="appearance-none rounded-full bg-[var(--bg)]/80 py-2 pl-3 pr-7 text-xs font-medium text-[var(--ink)] outline-none ring-1 ring-[var(--line-soft)] transition hover:ring-[var(--accent)]"
        >
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </label>

      <p className="ml-auto font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
        {stepIndex + 1}
        <span className="text-[var(--line)]"> / </span>
        {stepCount}
      </p>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <path d="M3 1.8v8.4L10.2 6 3 1.8Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <rect x="2.5" y="2" width="2.4" height="8" rx="0.6" />
      <rect x="7.1" y="2" width="2.4" height="8" rx="0.6" />
    </svg>
  );
}

function PrevIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M8.5 3.5 5 7l3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3.2 5.2A4.6 4.6 0 1 1 2.8 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M3.2 2.8v2.6H5.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
