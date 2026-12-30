export function isNewerVersion(candidate: string, current: string): boolean {
  const parse = (version: string) =>
    version.trim().replace(/^v/, "").split(".").map(Number);

  const next = parse(candidate);
  const now = parse(current);

  if (next.some(Number.isNaN)) return false;

  for (let i = 0; i < Math.max(next.length, now.length); i++) {
    const diff = (next[i] ?? 0) - (now[i] ?? 0);

    if (diff !== 0) return diff > 0;
  }

  return false;
}
