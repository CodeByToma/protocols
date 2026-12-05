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
    <div className="flex items-center justify-center gap-2 rounded border border-[var(--line)] bg-[var(--panel)] px-3 py-2 shadow-[var(--shadow)]">
      <label className="relative">
        <span className="sr-only">Vitesse</span>
        <select
          value={speed}
          onChange={(e) => onSpeed(Number(e.target.value) as Speed)}
          className="appearance-none rounded border border-[var(--line)] bg-white px-3 py-1.5 font-mono text-xs font-bold text-[var(--ink)] outline-none hover:border-[var(--accent)]"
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
        className="rounded border border-[var(--line)] px-2.5 py-1.5 text-[var(--ink)] transition hover:bg-[var(--accent-soft)] disabled:opacity-30"
        aria-label="Étape précédente"
      >
        ‹
      </button>

      <button
        type="button"
        onClick={onTogglePlay}
        className="rounded bg-[var(--accent)] px-5 py-2 font-display text-xs font-extrabold tracking-[0.18em] text-white shadow-[0_6px_18px_rgba(31,95,224,0.28)] transition hover:brightness-110"
      >
        {playing ? "PAUSE" : "PLAY"}
      </button>

      <button
        type="button"
        onClick={onStep}
        disabled={!canForward}
        className="rounded border border-[var(--line)] px-3 py-1.5 font-display text-xs font-extrabold tracking-wider text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-30"
      >
        STEP
      </button>

      <button
        type="button"
        onClick={onReset}
        className="rounded border border-[var(--line)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink-soft)] transition hover:bg-[var(--accent-soft)]"
        aria-label="Réinitialiser"
        title="Reset (R)"
      >
        ↺
      </button>
    </div>
  );
}
