/* eslint-disable @typescript-eslint/no-explicit-any */

import { getFingerprint } from "./fingerprint";

export async function getDeviceInfo() {
  return {
    fingerprint: await getFingerprint(),
    os: (navigator as any).userAgentData?.platform ?? navigator.platform,
    browser:
      (navigator as any).userAgentData?.brands
        ?.map((b: any) => b.brand)
        .join(", ") ?? "Unknown",
    browser_version: navigator.userAgent.match(/Chrome\/([\d]+)/)?.[1] ?? "",
    platform: navigator.platform,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    cpu: navigator.hardwareConcurrency,
    memory: (navigator as any).deviceMemory ?? null,
    screen: `${screen.width}x${screen.height}`,
    userAgent: navigator.userAgent,
  };
}
