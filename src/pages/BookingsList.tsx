import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { list } from "../api/client.ts";
import type { Booking, Stage } from "../api/types.ts";
import {
  ActionButton,
  Empty,
  PageHeader,
  StatusBadge,
} from "../components/ui.tsx";
import { formatDate, minutesToTime } from "../utils/time.ts";

const filters = [
  { label: "All", filter: "" },
  { label: "Today", filter: "day = today" },
  { label: "Coming up", filter: "day >= today && state != cancelled" },
  { label: "Requested", filter: "state = requested" },
  { label: "Confirmed", filter: "state = confirmed" },
];

const tone: Record<string, string> = {
  requested: "info",
  confirmed: "warn",
  played: "ok",
  cancelled: "neutral",
};

export default function BookingsList() {
  const nav = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stages, setStages] = useState<Map<string, string>>(new Map());
  const [active, setActive] = useState(2); // "Coming up"

  useEffect(() => {
    list<Stage>("venue_bookings_stage").then((r) => {
      const m = new Map<string, string>();
      for (const s of r.rows) m.set(s.id, s.name);
      setStages(m);
    });
  }, []);

  useEffect(() => {
    const f = filters[active];
    list<Booking>("venue_bookings_booking", {
      filter: f.filter || undefined,
      order: "day asc, start_minute asc",
    }).then((r) => setBookings(r.rows));
  }, [active]);

  return (
    <div>
      <PageHeader
        title="Bookings"
        right={
          <ActionButton onClick={() => nav("/bookings/new")}>
            + New Booking
          </ActionButton>
        }
      />

      {/* Quick filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {filters.map((f, i) => (
          <button
            key={f.label}
            onClick={() => setActive(i)}
            style={{
              padding: "6px 14px",
              borderRadius: 20,
              border:
                i === active ? "1px solid #6366f1" : "1px solid #d1d5db",
              background: i === active ? "#eef2ff" : "#fff",
              color: i === active ? "#6366f1" : "#374151",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {bookings.length === 0 ? (
        <Empty message="No bookings match this filter." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {bookings.map((b) => (
            <div
              key={b.id}
              onClick={() => nav(`/bookings/${b.id}`)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                background: "#fff",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                cursor: "pointer",
              }}
            >
              <div>
                <strong style={{ fontSize: 15 }}>{b.performer_name}</strong>
                <div
                  style={{ color: "#6b7280", fontSize: 13, marginTop: 2 }}
                >
                  {stages.get(b.stage_id) ?? "—"} · {formatDate(b.day)} ·{" "}
                  {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                </div>
              </div>
              <StatusBadge label={b.state} tone={tone[b.state]} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
