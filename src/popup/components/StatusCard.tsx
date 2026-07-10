import {
  CircleAlert,
  CircleCheckBig,
  MessageCircleMore,
  Users,
} from "lucide-react";

interface Props {
  loading: boolean;
  isGroup: boolean;
  groupName: string;
  totalMember: number;
}

export default function StatusCard({
  loading,
  isGroup,
  groupName,
  totalMember,
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <MessageCircleMore size={18} className="text-emerald-600" />

        <h2 className="font-semibold text-slate-800">WhatsApp Status</h2>
      </div>

      {!isGroup ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-amber-100 p-2">
              <CircleAlert size={18} className="text-amber-600" />
            </div>

            <div>
              <h3 className="font-semibold text-amber-800">
                No Group Selected
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-amber-700">
                Open a WhatsApp group first, then this extension will
                automatically detect it.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
              Current Group
            </p>

            <h3
              className="truncate text-lg font-bold text-slate-900"
              title={groupName}
            >
              {loading ? "Loading..." : groupName}
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                <Users size={18} className="text-emerald-600" />
              </div>

              <p className="text-xs text-slate-500">Members</p>

              <p className="mt-1 text-xl font-bold text-slate-900">
                {loading ? "..." : totalMember}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                <CircleCheckBig size={18} className="text-emerald-600" />
              </div>

              <p className="text-xs text-slate-500">Status</p>

              <p className="mt-1 font-semibold text-emerald-600">
                {loading ? "Checking..." : "Ready"}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
