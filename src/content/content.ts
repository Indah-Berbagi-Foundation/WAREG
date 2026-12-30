/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RPCResponse } from "../types/rpc";

declare const chrome: any;

const RPC_TIMEOUT_MS = 30_000;
const UI_TIMEOUT_MS = 60_000;

// QR code (logged out) or chat list (logged in).
const WHATSAPP_UI = "canvas, #pane-side";

function loadScript(file: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = chrome.runtime.getURL(file);
    script.onload = () => {
      script.remove();
      resolve();
    };
    script.onerror = () => reject(new Error(`Gagal memuat ${file}`));

    document.documentElement.appendChild(script);
  });
}

// wa-js looks up WhatsApp modules as soon as it loads. Loading it before they
// exist leaves it broken and can freeze the page.
function waitForWhatsAppUI(): Promise<void> {
  return new Promise((resolve) => {
    const startedAt = Date.now();

    const check = () => {
      const timedOut = Date.now() - startedAt > UI_TIMEOUT_MS;

      if (timedOut || document.querySelector(WHATSAPP_UI)) {
        resolve();
      } else {
        setTimeout(check, 300);
      }
    };

    check();
  });
}

// inject.js sets WPPConfig, which wa-js reads while loading.
loadScript("inject.js")
  .then(waitForWhatsAppUI)
  .then(() => loadScript("wppconnect-wa.js"))
  .catch((err) => console.error("WAREG:", err));

function sendRPC(action: string): Promise<RPCResponse> {
  return new Promise((resolve) => {
    const id = crypto.randomUUID();

    const finish = (response: RPCResponse) => {
      clearTimeout(timer);
      window.removeEventListener("message", listener);
      resolve(response);
    };

    const listener = (event: MessageEvent) => {
      if (event.source !== window) return;

      if (event.data?.type !== "WA_RPC_RESULT") return;

      if (event.data.id !== id) return;

      finish(event.data);
    };

    const timer = setTimeout(
      () =>
        finish({
          success: false,
          error: "WhatsApp Web tidak merespons. Muat ulang tab lalu coba lagi.",
        }),
      RPC_TIMEOUT_MS,
    );

    window.addEventListener("message", listener);

    window.postMessage({ type: "WA_RPC", id, action }, window.location.origin);
  });
}

chrome.runtime.onMessage.addListener(
  (
    message: { type: string; action: string },
    _sender: unknown,
    sendResponse: (response: RPCResponse) => void,
  ) => {
    if (message.type !== "WA_RPC") return;

    sendRPC(message.action).then(sendResponse);

    return true;
  },
);
