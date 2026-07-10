/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    WPP: any;
  }
}

export function getWPP() {
  if (!window.WPP) {
    throw new Error("WPP belum tersedia");
  }

  return window.WPP;
}
