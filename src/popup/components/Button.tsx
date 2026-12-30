import { LoaderCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  variant?: "primary" | "secondary" | "danger";
  icon?: LucideIcon;
}

export default function Button({
  children,
  onClick,
  disabled = false,
  loading = false,
  fullWidth = true,
  variant = "primary",
  icon: Icon,
}: ButtonProps) {
  const variantClass = {
    primary:
      "bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm hover:shadow-md",

    secondary:
      "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200",

    danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-md",
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl
        px-4 py-3
        text-sm font-semibold
        transition-all duration-200
        active:scale-[0.98]
        ${fullWidth ? "w-full" : ""}
        ${disabled ? "bg-slate-200 text-slate-600" : variantClass[variant]}
      `}
    >
      {loading ? (
        <>
          <LoaderCircle
            size={18}
            aria-hidden="true"
            className="motion-safe:animate-spin"
          />
          {children}
        </>
      ) : (
        <>
          {Icon && <Icon size={18} aria-hidden="true" />}

          {children}
        </>
      )}
    </button>
  );
}
