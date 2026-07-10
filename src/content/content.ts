/* eslint-disable @typescript-eslint/no-explicit-any */

declare const chrome: any;

// console.log("Content Loaded");

const wpp = document.createElement("script");
wpp.src = chrome.runtime.getURL("wppconnect-wa.js");

wpp.onload = () => {
  // console.log("WPP Loaded");

  const inject = document.createElement("script");
  inject.src = chrome.runtime.getURL("inject.js");

  document.documentElement.appendChild(inject);
};

document.documentElement.appendChild(wpp);

function sendRPC(action: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    const id = crypto.randomUUID();

    const listener = (event: MessageEvent) => {
      if (event.source !== window) return;

      if (event.data?.type !== "WA_RPC_RESULT") return;

      if (event.data.id !== id) return;

      window.removeEventListener("message", listener);

      resolve(event.data);
    };

    window.addEventListener("message", listener);

    window.postMessage(
      {
        type: "WA_RPC",
        id,
        action,
        payload,
      },
      "*",
    );
  });
}

chrome.runtime.onMessage.addListener(
  (
    message: { type: string; action: string; payload: unknown },
    sender: any,
    sendResponse: ((value: any) => any) | null | undefined,
  ) => {
    void sender;

    if (message.type !== "WA_RPC") return;

    sendRPC(message.action, message.payload).then(sendResponse);

    return true;
  },
);
