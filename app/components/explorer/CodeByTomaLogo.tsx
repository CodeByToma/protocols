"use client";

import Image from "next/image";

const SITE_URL = "https://codebytoma.fr";

interface CodeByTomaLogoProps {
  /** Visual size in pixels (outer badge). */
  size?: number;
  className?: string;
}

/** Circular CodeByToma seal — slow spin, soft glow, links home. */
export function CodeByTomaLogo({ size = 40, className = "" }: CodeByTomaLogoProps) {
  return (
    <a
      href={SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`cbt-logo group relative inline-grid place-items-center ${className}`}
      style={{ width: size, height: size }}
      title="CodeByToma"
      aria-label="CodeByToma — ouvrir le site"
    >
      <span className="cbt-logo-glow" aria-hidden />
      <span className="cbt-logo-disk">
        <Image
          src="/logo-codebytoma.png"
          alt="Code By Toma — Développeur Informatique"
          width={500}
          height={500}
          className="cbt-logo-img"
          priority
        />
      </span>
    </a>
  );
}
