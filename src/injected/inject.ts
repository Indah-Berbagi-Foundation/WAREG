import {
  extractCurrentGroupMembers,
  getCurrentGroupInfo,
} from "../services/groups";

// wa-js reads this once while loading, so inject.js must run before it.
window.WPPConfig = { ...window.WPPConfig, disableGoogleAnalytics: true };

const actions = new Map<string, () => Promise<unknown>>([
  ["extractCurrentGroupMembers", extractCurrentGroupMembers],
  ["getCurrentGroupInfo", getCurrentGroupInfo],
]);

window.addEventListener("message", async (event) => {
  if (event.source !== window) return;

  if (event.data?.type !== "WA_RPC") return;

  const { id, action } = event.data;

  const reply = (result: object) =>
    window.postMessage(
      { type: "WA_RPC_RESULT", id, ...result },
      window.location.origin,
    );

  try {
    const fn = actions.get(action);

    if (!fn) {
      throw new Error(`Action "${action}" tidak ditemukan`);
    }

    reply({ success: true, data: await fn() });
  } catch (err) {
    reply({
      success: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
});
