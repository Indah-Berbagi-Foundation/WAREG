import { Download } from "lucide-react";

import Button from "./Button";

interface Props {
  loading: boolean;
  onExtract: () => void;
  isGroup: boolean;
  message: string;
}

export default function ActionCard({
  loading,
  onExtract,
  isGroup,
  message,
}: Props) {
  return (
    <section aria-label="Unduh anggota grup" className="mt-5">
      <Button
        disabled={!isGroup}
        icon={Download}
        loading={loading}
        onClick={onExtract}
      >
        {loading ? "Mengambil data..." : "Download CSV"}
      </Button>

      <p role="status" className="mt-2 text-xs leading-relaxed text-slate-600">
        {message ||
          (isGroup
            ? "Berisi nama dan nomor telepon anggota grup."
            : "Tombol aktif setelah grup dibuka.")}
      </p>
    </section>
  );
}
