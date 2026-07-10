/* eslint-disable @typescript-eslint/no-explicit-any */

import { CheckCircle2, WifiOff, MessageCircleMore } from "lucide-react";
import { logoutUser } from "../../services/auth";
import { CiLogout } from "react-icons/ci";

interface HeaderProps {
  connected?: boolean;
}

declare const chrome: any;

export default function Header({ connected = false }: HeaderProps) {
  const logout = async () => {
    try {
      const { userId } = await chrome.storage.local.get("userId");

      if (userId) {
        await logoutUser(userId);
      }
    } finally {
      await chrome.storage.local.remove(["logged", "userId", "username"]);
      window.location.reload();
    }
  };

  return (
    <header className="mb-5 flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-500/20">
          <MessageCircleMore size={24} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            WAREG
          </h1>

          <p className="text-xs text-slate-500">WhatsApp Remote Group</p>
        </div>
      </div>

      <div
        className={`flex flex-col items-end justify-end gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
          connected
            ? "bg-emerald-50 text-emerald-700"
            : "bg-red-50 text-red-600"
        }`}
      >
        <div className="flex items-center gap-2">
          {connected ? <CheckCircle2 size={15} /> : <WifiOff size={15} />}

          <span>{connected ? "Connected" : "Disconnected"}</span>
        </div>
        <button
          onClick={logout}
          className="hover:cursor-pointer w-18 flex items-center justify-center gap-2 rounded-full bg-red-100 px-1 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-200"
        >
          <CiLogout size={15} />
          Logout
        </button>
      </div>
    </header>
  );
}
