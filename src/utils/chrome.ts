/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RPCResponse } from "../types/rpc";

declare const chrome: any;

const WHATSAPP_URL = "https://web.whatsapp.com/";

export async function callWhatsApp<T>(action: string): Promise<T> {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  // tab.url is only readable for hosts listed in host_permissions.
  if (!tab?.id || !tab.url?.startsWith(WHATSAPP_URL)) {
    throw new Error("Buka tab WhatsApp Web terlebih dahulu.");
  }

  let response: RPCResponse | undefined;

  try {
    response = await chrome.tabs.sendMessage(tab.id, {
      type: "WA_RPC",
      action,
    });
  } catch {
    throw new Error("Muat ulang tab WhatsApp Web (F5), lalu coba lagi.");
  }

  if (!response?.success) {
    throw new Error(response?.error ?? "Terjadi kesalahan.");
  }

  return response.data as T;
}
