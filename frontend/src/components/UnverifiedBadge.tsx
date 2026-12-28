import { AlertTriangle } from "lucide-react";

export function UnverifiedBadge({
  label = "Data contoh / dalam verifikasi",
}: {
  label?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent-300 bg-accent-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent-700">
      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
