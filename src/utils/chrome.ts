/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ExtensionMessage } from "../types/message";

declare const chrome: any;

export async function sendToCurrentTab(message: ExtensionMessage) {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!tab.id) {
    throw new Error("Tab tidak ditemukan");
  }

  return chrome.tabs.sendMessage(tab.id, message);
}

export async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  return tab;
}
