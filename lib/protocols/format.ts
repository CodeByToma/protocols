/** Catalog timestamps are seconds since the first packet. */
export function formatPacketTime(seconds: number): string {
  return `${Math.round(seconds * 1000)} ms`;
}

/** Soften shouty ALL-CAPS labels inherited from lesson data. */
export function formatStepTitle(title: string): string {
  const lower = title.toLocaleLowerCase("fr-FR");
  return lower.charAt(0).toLocaleUpperCase("fr-FR") + lower.slice(1);
}
