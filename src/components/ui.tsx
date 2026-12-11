import type { ReactNode, CSSProperties } from "react";

/* ── Status badge ──────────────────────────────────────────────────────── */

const toneColors: Record<string, CSSProperties> = {
  info: { background: "#dbeafe", color: "#1e40af" },
  warn: { background: "#fef3c7", color: "#92400e" },
  ok: { background: "#d1fae5", color: "#065f46" },
  neutral: { background: "#f3f4f6", color: "#374151" },
  danger: { background: "#fee2e2", color: "#991b1b" },
};

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: string;
}) {
  const style = toneColors[tone] ?? toneColors.neutral;
  return (
    <span
      style={{
        ...style,
        padding: "2px 10px",
        borderRadius: 12,
        fontSize: 13,
        fontWeight: 600,
        textTransform: "capitalize",
      }}
    >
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
  style,
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "danger" | "secondary";
  disabled?: boolean;
  style?: CSSProperties;
}) {
  const base: CSSProperties = {
    padding: "8px 20px",
    borderRadius: 8,
    border: "none",
    fontWeight: 600,
    fontSize: 14,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "background 0.15s",
  };
  const variants: Record<string, CSSProperties> = {
    primary: { background: "#6366f1", color: "#fff" },
    danger: { background: "#ef4444", color: "#fff" },
    secondary: { background: "#e5e7eb", color: "#374151" },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant], ...style }}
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
  color = "#6366f1",
}: {
  icon: string;
  label: string;
  onClick: () => void;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        padding: "20px 16px",
        borderRadius: 16,
        border: "2px solid #e5e7eb",
        background: "#fff",
        cursor: "pointer",
        minWidth: 120,
        transition: "border-color 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.boxShadow = `0 0 0 1px ${color}33`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#e5e7eb";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <span style={{ fontSize: 28 }}>{icon}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>
        {label}
      </span>
    </button>
  );
}

/* ── Empty state ───────────────────────────────────────────────────────── */

export function Empty({ message }: { message: string }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: 40,
        color: "#9ca3af",
        fontSize: 15,
      }}
    >
      {message}
    </div>
  );
}

/* ── Page shell ────────────────────────────────────────────────────────── */

export function PageHeader({
  title,
  right,
}: {
  title: string;
  right?: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
      }}
    >
      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{title}</h2>
      {right}
    </div>
  );
}
