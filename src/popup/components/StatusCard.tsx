import {
  CircleAlert,
  CircleCheck,
  CircleDashed,
  LoaderCircle,
} from "lucide-react";

export type WhatsAppStatus = "checking" | "connected" | "disconnected";

interface Props {
  whatsapp: WhatsAppStatus;
  problem: string;
  isGroup: boolean;
  groupName: string;
  totalMember: number;
}

const ICONS = {
  checking: { Icon: LoaderCircle, color: "text-slate-500 motion-safe:animate-spin" },
  ok: { Icon: CircleCheck, color: "text-emerald-700" },
  problem: { Icon: CircleAlert, color: "text-red-700" },
  waiting: { Icon: CircleDashed, color: "text-slate-500" },
};

interface RowProps {
  state: keyof typeof ICONS;
  label: string;
  value: string;
  detail?: string;
}

function StatusRow({ state, label, value, detail }: RowProps) {
  const { Icon, color } = ICONS[state];

  return (
    <li className="flex gap-3 py-4">
      <Icon size={22} aria-hidden="true" className={`mt-0.5 shrink-0 ${color}`} />

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>

        <p className="truncate text-base font-semibold text-slate-900" title={value}>
          {value}
        </p>

        {detail && <p className="mt-0.5 text-sm text-slate-600">{detail}</p>}
      </div>
    </li>
  );
}

function whatsAppRow(whatsapp: WhatsAppStatus, problem: string): RowProps {
  const label = "WhatsApp Web";

  if (whatsapp === "connected") return { state: "ok", label, value: "Terhubung" };

  if (whatsapp === "checking") {
    return { state: "checking", label, value: "Memeriksa..." };
  }

  return { state: "problem", label, value: "Belum terhubung", detail: problem };
}

export default function StatusCard({
  whatsapp,
  problem,
  isGroup,
  groupName,
  totalMember,
}: Props) {
  const label = "Grup";

  const group: RowProps = isGroup
    ? {
        state: "ok",
        label,
        value: groupName,
        detail: `${totalMember.toLocaleString("id-ID")} anggota, tidak termasuk kamu`,
      }
    : {
        state: "waiting",
        label,
        value: "Belum ada grup dibuka",
        detail:
          whatsapp === "connected"
            ? "Klik salah satu grup di WhatsApp Web."
            : "Hubungkan WhatsApp Web dulu.",
      };

  return (
    <section aria-label="Status koneksi">
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        <StatusRow {...whatsAppRow(whatsapp, problem)} />
        <StatusRow {...group} />
      </ul>
    </section>
  );
}
