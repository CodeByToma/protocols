"use client";

import Image from "next/image";
import { AUTHOR } from "@/lib/signature";

interface CodeByTomaLogoProps {
  /** Visual size in pixels (outer badge). */
  size?: number;
  className?: string;
}

/** Circular CodeByToma seal — slow spin, soft glow, links home. */
export function CodeByTomaLogo({ size = 40, className = "" }: CodeByTomaLogoProps) {
  return (
    <a
      href={AUTHOR.site}
      target="_blank"
      rel="noopener noreferrer"
      className={`cbt-logo group relative inline-grid place-items-center ${className}`}
      style={{ width: size, height: size }}
      title={`${AUTHOR.name} — ${AUTHOR.site}`}
      aria-label={`${AUTHOR.name} — ouvrir le site`}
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
