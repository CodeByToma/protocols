"use client";

import type { Speed } from "./useExplorer";

interface PlaybackBarProps {
  playing: boolean;
  speed: Speed;
  canBack: boolean;
  canForward: boolean;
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
  onTogglePlay,
  onStep,
  onBack,
  onReset,
  onSpeed,
}: PlaybackBarProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      <label className="relative">
        <span className="sr-only">Vitesse</span>
        <select
          value={speed}
          onChange={(e) => onSpeed(Number(e.target.value) as Speed)}
          className="appearance-none rounded-full bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] outline-none ring-1 ring-[var(--line)] hover:ring-[var(--accent)]"
        >
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        onClick={onBack}
        disabled={!canBack}
        className="rounded-full bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)] transition hover:text-[var(--accent)] disabled:opacity-30"
        aria-label="Étape précédente"
      >
        ‹
      </button>

      <button
        type="button"
        onClick={onTogglePlay}
        className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-[var(--panel)] transition hover:brightness-110"
      >
        {playing ? "Pause" : "Lancer"}
      </button>

      <button
        type="button"
        onClick={onStep}
        disabled={!canForward}
        className="rounded-full bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] ring-1 ring-[var(--line)] transition hover:ring-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-30"
      >
        Pas à pas
      </button>

      <button
        type="button"
        onClick={onReset}
        className="rounded-full bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--ink-soft)] transition hover:text-[var(--accent)]"
        aria-label="Réinitialiser"
        title="Réinitialiser"
      >
        ↺
      </button>
    </div>
  );
}
