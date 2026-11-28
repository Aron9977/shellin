/** className 조각을 합친다. false, null, undefined는 건너뛴다. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
