import { useRef, useState, useEffect, type ReactNode } from "react";

/* ── Status badge ──────────────────────────────────────────────────────── */

const toneClass: Record<string, string> = {
  info: "bg-[var(--m3-primary-container)] text-primary",
  warning: "bg-[var(--m3-secondary-container)] text-secondary",
  warn: "bg-[var(--m3-secondary-container)] text-secondary",
  success: "bg-[var(--m3-tertiary-container)] text-success",
  ok: "bg-[var(--m3-tertiary-container)] text-success",
  neutral: "bg-base-200 text-base-content/60",
  error: "bg-error/20 text-error",
  danger: "bg-error/20 text-error",
};

export function StatusBadge({
  label,
  tone = "neutral",
  animate,
}: {
  label: string;
  tone?: string;
  animate?: string;
}) {
  const cls = toneClass[tone] ?? "bg-base-200 text-base-content/60";
  return (
    <span className={animate ?? "animate-badge-bounce"}>
      <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold capitalize rounded-full ${cls}`}>
        {label}
      </span>
    </span>
  );
}

/* ── Action button ─────────────────────────────────────────────────────── */

export function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled,
  loading,
  size = "md",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "danger" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  size?: "sm" | "md";
}) {
  const variantCls = {
    primary: "btn-primary",
    danger: "btn-error",
    secondary: "btn-ghost",
  }[variant];
  const sizeCls = size === "sm" ? "btn-sm" : "";
  const spinnerSize = size === "sm" ? "loading-xs" : "loading-sm";
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn ${variantCls} ${sizeCls}`}
    >
      {loading && <span className={`loading loading-spinner ${spinnerSize}`} />}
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
      className="flex flex-col items-center gap-2 px-5 py-4 rounded-3xl bg-base-100 border border-base-300 hover:border-primary hover:bg-primary/5 hover:shadow-md active:scale-95 transition-all cursor-pointer min-w-28 text-center shadow-sm"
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
  title: _title,
  right,
}: {
  title: string;
  right?: ReactNode;
}) {
  // Title now comes from the top app bar in Layout; render only the right
  // slot (e.g. a FAB or action) when present.
  return right ? <div className="flex justify-end mb-5">{right}</div> : null;
}

/* ── Filter chips (M3 style, replaces segmented join) ──────────────────── */

export function FilterChips<T extends { label: string; badge?: number }>({
  filters,
  active,
  onChange,
}: {
  filters: T[];
  active: number;
  onChange: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () =>
      setCanScroll(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    check();
    el.addEventListener("scroll", check, { passive: true });
    return () => el.removeEventListener("scroll", check);
  }, [filters.length]);

  return (
    <div className="relative">
      <div
        ref={ref}
        className="flex overflow-x-auto gap-2 scroll-hide"
      >
        {filters.map((f, i) => (
          <button
            key={f.label}
            onClick={() => onChange(i)}
            className={`btn btn-sm rounded-full whitespace-nowrap shrink-0 ${i === active
              ? "bg-primary/15 text-primary border-primary/30 font-semibold"
              : "bg-base-100 border border-base-300 text-base-content/70"
              }`}
          >
            {f.label}
            {f.badge != null && f.badge > 0 && (
              <span className="badge badge-sm badge-primary ml-1">{f.badge}</span>
            )}
          </button>
        ))}
      </div>
      {canScroll && (
        <div className="absolute right-0 top-0 bottom-0 w-8 pointer-events-none bg-gradient-to-l from-base-200 to-transparent" />
      )}
    </div>
  );
}

// Alias: page files still import FilterTabs; the sibling task will rename them.
export const FilterTabs = FilterChips;

/* ── FAB (Floating Action Button) ──────────────────────────────────────── */

export function Fab({
  onClick,
  icon = "+",
  label,
}: {
  onClick: () => void;
  icon?: string;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label ?? "action"}
      className="fixed bottom-6 right-4 z-30 btn animate-fab-press rounded-2xl h-14 w-auto min-w-14 px-4 shadow-lg bg-[var(--m3-primary-container)] text-primary border-0 hover:brightness-95 active:scale-95 transition-transform flex items-center gap-2"
    >
      <span className="text-2xl leading-none">{icon}</span>
      {label && <span className="text-sm font-semibold tracking-wide">{label}</span>}
    </button>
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

/* ── Linear progress (M3 indeterminate) ────────────────────────────────── */

export function LinearProgress() {
  return (
    <div
      className="progress h-1 w-full bg-base-200 overflow-hidden"
      role="progressbar"
      data-testid="linear-progress"
    >
      <div className="linear-progress-bar h-full bg-primary" />
    </div>
  );
}

/* ── Skeleton card ─────────────────────────────────────────────────────── */

export function SkeletonCard() {
  return (
    <div className="surface-container-low rounded-3xl shadow-sm p-4 animate-pulse">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="h-4 bg-base-300 rounded w-32 mb-2" />
          <div className="h-3 bg-base-300 rounded w-48" />
        </div>
        <div className="h-6 bg-base-300 rounded-full w-20" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-2" data-testid="skeleton-list">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

/* ── Error with retry ──────────────────────────────────────────────────── */

export function ErrorRetry({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-base-content/60" data-testid="error-retry">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="text-sm">{message}</p>
      <button className="btn btn-sm btn-primary rounded-full" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
