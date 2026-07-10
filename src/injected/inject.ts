/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getGroups,
  getCurrentGroup,
  extractCurrentGroupMembers,
  getCurrentGroupInfo,
} from "../services/groups";

const actions: Record<string, (...args: any[]) => Promise<any>> = {
  getGroups,
  getCurrentGroup,
  extractCurrentGroupMembers,
  getCurrentGroupInfo,
};

// console.log("WAREG Ready");

window.addEventListener("message", async (event) => {
  if (event.source !== window) return;

  if (event.data?.type !== "WA_RPC") return;

  const { id, action, payload } = event.data;

  try {
    const fn = actions[action];

    if (!fn) {
      throw new Error(`Action "${action}" tidak ditemukan`);
    }

    const result = await fn(payload);

    window.postMessage(
      {
        type: "WA_RPC_RESULT",
        id,
        success: true,
        data: result,
      },
      "*",
    );
  } catch (err: any) {
    window.postMessage(
      {
        type: "WA_RPC_RESULT",
        id,
        success: false,
        error: err.message,
      },
      "*",
    );
  }
});
