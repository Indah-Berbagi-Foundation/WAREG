import { Globe } from "lucide-react";
import { FaGithub, FaInstagram } from "react-icons/fa";

declare const __APP_VERSION__: string;

export default function Footer() {
  return (
    <footer className="mt-6 border-t border-slate-200 pt-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-700">
            Made by muhismail015
          </p>

          <p className="text-xs text-slate-500">
            WAREG - WhatsApp Remote Group
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://muhismail.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600"
          >
            <Globe size={18} />
          </a>

          <a
            href="https://www.instagram.com/muhh.ismail__/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-pink-50 hover:text-pink-600"
          >
            <FaInstagram size={18} />
          </a>

          <a
            href="https://github.com/muhismail015"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <FaGithub size={18} />
          </a>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-400">© 2026 Muhammad Ismail</span>

        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          {__APP_VERSION__}
        </span>
      </div>
    </footer>
  );
}
