import type { ReactNode } from "react";

/* ── Status badge ──────────────────────────────────────────────────────── */

const toneClass: Record<string, string> = {
  info: "badge-info",
  warn: "badge-warning",
  ok: "badge-success",
  neutral: "badge-neutral",
  danger: "badge-error",
};

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: string;
}) {
  const cls = toneClass[tone] ?? "badge-neutral";
  return (
    <span className={`badge ${cls} badge-sm font-semibold capitalize`}>
      {label}
    </span>
  );
}

/* ── Action button ─────────────────────────────────────────────────────── */

export function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled,
  size = "md",
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "danger" | "secondary";
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const variantCls = {
    primary: "btn-primary",
    danger: "btn-error",
    secondary: "btn-ghost",
  }[variant];
  const sizeCls = size === "sm" ? "btn-sm" : "";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn ${variantCls} ${sizeCls}`}
    >
      {children}
    </button>
  );
}

/* ── Quick action card (home screen) ───────────────────────────────────── */

export function QuickAction({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 px-5 py-4 rounded-2xl bg-base-100 border border-base-300 hover:border-primary hover:bg-primary/5 hover:shadow-md active:scale-95 transition-all cursor-pointer min-w-28 text-center"
    >
      <span className="text-3xl">{icon}</span>
      <span className="text-xs font-semibold text-base-content">{label}</span>
    </button>
  );
}

/* ── Empty state ───────────────────────────────────────────────────────── */

export function Empty({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-base-content/40">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-10 w-10"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  );
}

/* ── Page header ───────────────────────────────────────────────────────── */

export function PageHeader({
  title,
  right,
}: {
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {right}
    </div>
  );
}

/* ── Filter tabs (segmented join) ──────────────────────────────────────── */

export function FilterTabs<T extends { label: string }>({
  filters,
  active,
  onChange,
}: {
  filters: T[];
  active: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="join flex-wrap gap-y-1 mb-5">
      {filters.map((f, i) => (
        <button
          key={f.label}
          onClick={() => onChange(i)}
          className={`btn btn-sm join-item ${i === active ? "btn-primary" : "btn-ghost border border-base-300"}`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

/* ── Form field wrapper ────────────────────────────────────────────────── */

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="form-control w-full">
      <div className="label pb-1">
        <span className="label-text font-medium">{label}</span>
      </div>
      {children}
    </label>
  );
}
