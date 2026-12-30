import FingerprintJS from "@fingerprintjs/fingerprintjs";

let visitorId: string | null = null;

export async function getFingerprint() {
  if (visitorId) return visitorId;

  const fp = await FingerprintJS.load({ monitoring: false });
  const result = await fp.get();
  visitorId = result.visitorId;

  return visitorId;
}
