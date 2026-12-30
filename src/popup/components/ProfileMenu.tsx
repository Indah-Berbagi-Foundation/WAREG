import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";

import { currentUsername, logoutUser } from "../../services/auth";

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const username = currentUsername();

  useEffect(() => {
    if (!open) return;

    const closeOutside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      // Chrome closes the whole popup on Escape unless it is prevented.
      event.preventDefault();
      setOpen(false);
      toggle.current?.focus();
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const logout = async () => {
    setLeaving(true);

    try {
      await logoutUser();
    } finally {
      window.location.reload();
    }
  };

  return (
    <div ref={menu} className="relative">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={`Akun ${username}`}
        title={`Masuk sebagai ${username}`}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 py-1.5 pr-2 pl-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 active:bg-slate-100"
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800 uppercase"
        >
          {username.charAt(0)}
        </span>

        <span className="max-w-24 truncate">{username}</span>

        <ChevronDown size={16} aria-hidden="true" className="text-slate-500" />
      </button>

      {open && (
        <div
          id="profile-menu"
          className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
        >
          <div className="px-3 py-2">
            <p className="text-xs text-slate-500">Masuk sebagai</p>
            <p className="font-semibold break-all text-slate-900">{username}</p>
          </div>

          <button
            type="button"
            disabled={leaving}
            onClick={logout}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 active:bg-red-100 disabled:opacity-60"
          >
            <LogOut size={16} aria-hidden="true" />
            {leaving ? "Sedang keluar..." : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}
