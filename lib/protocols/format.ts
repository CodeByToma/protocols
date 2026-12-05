/** Soften shouty ALL-CAPS labels inherited from lesson data. */
export function formatStepTitle(title: string): string {
  const lower = title.toLocaleLowerCase("fr-FR");
  return lower.charAt(0).toLocaleUpperCase("fr-FR") + lower.slice(1);
}
