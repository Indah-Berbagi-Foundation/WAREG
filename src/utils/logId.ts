// The Firebase Console sorts documents by ID, so the ID starts with the time.
// It always uses Jakarta time, to keep the order right across devices.
export function logId(time: Date, username: string, action: string): string {
  const stamp = time
    .toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
    .replace(" ", "_")
    .replaceAll(":", "-");
  const name = username.replace(/[^\w.-]/g, "-") || "unknown";
  const suffix = crypto.randomUUID().slice(0, 4);

  return `${stamp}_${name}_${action}_${suffix}`;
}
