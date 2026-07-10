import { Download, Sparkles } from "lucide-react";

import Button from "./Button";

interface Props {
  loading: boolean;
  onExtract: () => void;
  isGroup: boolean;
}

export default function ActionCard({ loading, onExtract, isGroup }: Props) {
  return (
    <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <Sparkles size={18} className="text-emerald-600" />

        <h2 className="font-semibold text-slate-800">Extract Members</h2>
      </div>

      <div className="space-y-3">
        <Button
          disabled={!isGroup || loading}
          icon={Download}
          loading={loading}
          onClick={onExtract}
        >
          {loading ? "Extracting..." : "Download CSV"}
        </Button>

        {isGroup ? (
          <p className="text-xs pt-1 text-zinc-500">
            CSV akan otomatis terunduh setelah proses extract selesai.
          </p>
        ) : (
          <p className="rounded-lg bg-amber-50 pt-1 text-xs leading-relaxed text-amber-700">
            Open a WhatsApp group first before extracting members.
          </p>
        )}
      </div>
    </section>
  );
}
