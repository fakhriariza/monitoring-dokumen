// components/Badges.tsx
import { DocStatus, AlertLevel } from "@/lib/firestore";

const STATUS_STYLES: Record<DocStatus, string> = {
  draft: "bg-gray-100 text-gray-500",
  review: "bg-blue-50 text-blue-700",
  revisi: "bg-amber-50 text-amber-700",
  selesai: "bg-green-50 text-green-700",
  batal: "bg-red-50 text-red-600",
};

const STATUS_LABELS: Record<DocStatus, string> = {
  draft: "Draft",
  review: "Dalam Review",
  revisi: "Perlu Revisi",
  selesai: "Selesai",
  batal: "Dibatalkan",
};

export function StatusBadge({ status }: { status: DocStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const DAYS_STYLES: Record<AlertLevel, string> = {
  normal: "bg-green-50 text-green-700",
  warn: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  ok: "bg-gray-100 text-gray-400",
};

export function DaysBadge({ days, level }: { days: number; level: AlertLevel }) {
  if (level === "ok") return <span className="text-[12px] text-gray-400 font-mono">—</span>;
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-[11px] font-mono font-medium ${DAYS_STYLES[level]}`}
    >
      {days}h
    </span>
  );
}
