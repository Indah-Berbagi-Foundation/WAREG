export function sanitizeString(value: unknown, fallback = "null"): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const text = value.trim();

  return text.length > 0 ? text : fallback;
}
