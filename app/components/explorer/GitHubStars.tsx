"use client";

import { useEffect, useState } from "react";

const REPO = "CodeByToma/protocols";
const REPO_URL = `https://github.com/${REPO}`;

function formatStars(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    return `${k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(n);
}

export function GitHubStars() {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`https://api.github.com/repos/${REPO}`, {
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!res.ok) return;
        const data = (await res.json()) as { stargazers_count?: number };
        if (!cancelled && typeof data.stargazers_count === "number") {
          setStars(data.stargazers_count);
        }
      } catch {
        /* keep null — still link to the repo */
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-9 items-center gap-2 rounded-xl bg-[var(--panel)] px-2.5 text-[var(--ink-soft)] ring-1 ring-[var(--line-soft)] transition hover:text-[var(--ink-strong)] hover:ring-[var(--line)]"
      title="Voir sur GitHub"
      aria-label={
        stars === null
          ? "Ouvrir le dépôt GitHub"
          : `Ouvrir le dépôt GitHub · ${stars} étoile${stars === 1 ? "" : "s"}`
      }
    >
      <GitHubIcon />
      <span className="hidden items-center gap-1.5 sm:inline-flex">
        <span className="text-xs font-medium">GitHub</span>
        <span
          className="inline-flex min-w-[1.5rem] items-center justify-center gap-0.5 rounded-md bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[var(--ink)] ring-1 ring-[var(--line-soft)]"
          aria-hidden={stars === null}
        >
          <StarIcon />
          {stars === null ? "—" : formatStars(stars)}
        </span>
      </span>
      <span className="inline-flex items-center gap-0.5 font-mono text-[11px] tabular-nums sm:hidden">
        <StarIcon />
        {stars === null ? "—" : formatStars(stars)}
      </span>
    </a>
  );
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2C6.477 2 2 6.586 2 12.253c0 4.537 2.865 8.38 6.839 9.738.5.094.683-.222.683-.492 0-.243-.01-.99-.014-1.796-2.782.618-3.37-1.37-3.37-1.37-.454-1.18-1.11-1.494-1.11-1.494-.908-.635.069-.622.069-.622 1.003.072 1.531 1.053 1.531 1.053.892 1.563 2.341 1.112 2.91.85.091-.66.35-1.112.636-1.367-2.22-.259-4.555-1.14-4.555-5.074 0-1.121.39-2.038 1.029-2.757-.103-.258-.446-1.302.098-2.714 0 0 .84-.275 2.75 1.052A9.36 9.36 0 0 1 12 6.844a9.36 9.36 0 0 1 2.504.345c1.909-1.327 2.748-1.052 2.748-1.052.546 1.412.203 2.456.1 2.714.64.719 1.028 1.636 1.028 2.757 0 3.944-2.339 4.812-4.566 5.066.359.317.679.942.679 1.9 0 1.372-.012 2.477-.012 2.814 0 .273.18.592.688.491C19.138 20.63 22 16.787 22 12.253 22 6.586 17.523 2 12 2Z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.5 14.9 9l7.1.6-5.4 4.7 1.7 6.9L12 17.8 5.7 21.2l1.7-6.9L2 9.6 9.1 9 12 2.5Z" />
    </svg>
  );
}
