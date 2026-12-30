/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";

import { checkForUpdate, type Update } from "../../services/update";
import Button from "./Button";

declare const chrome: any;

export default function UpdateNotice() {
  const [update, setUpdate] = useState<Update | null>(null);

  useEffect(() => {
    void checkForUpdate().then(setUpdate);
  }, []);

  if (!update) return null;

  return (
    <section
      role="status"
      className="mb-4 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-slate-700"
    >
      <p className="font-semibold text-slate-900">
        Versi {update.version} tersedia
      </p>

      <Button
        onClick={() => chrome.tabs.create({ url: update.url, active: false })}
      >
        Unduh pembaruan
      </Button>

      <p>
        Ekstrak file zip ke folder WAREG yang lama dan timpa isinya. Setelah itu
        klik tombol di bawah, lalu tekan F5 di WhatsApp Web.
      </p>

      <Button variant="secondary" onClick={() => chrome.runtime.reload()}>
        Sudah diekstrak, muat ulang
      </Button>
    </section>
  );
}
