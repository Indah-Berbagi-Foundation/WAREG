/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    WPP: any;
    WPPConfig: any;
  }
}

export function getWPP() {
  if (!window.WPP) {
    throw new Error("WhatsApp Web belum siap. Tunggu sebentar.");
  }

  // On the QR screen, looking up chat modules blocks the whole page.
  if (window.WPP.loader?.isLoggedIn === false) {
    throw new Error("Masuk ke WhatsApp Web terlebih dahulu.");
  }

  return window.WPP;
}
