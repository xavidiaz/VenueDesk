import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { list } from "../api/client.ts";
import type { FilterCondition } from "../api/client.ts";
import type { VenueEvent } from "../api/types.ts";
import { ActionButton, Empty, PageHeader, StatusBadge } from "../components/ui.tsx";
import { formatDatetime } from "../utils/time.ts";

const filters: { label: string; conditions: FilterCondition[] }[] = [
  { label: "All", conditions: [] },
  {
    label: "Draft",
    conditions: [{ field: "state", op: "eq", value: "draft" }],
  },
  {
    label: "Announced",
    conditions: [{ field: "state", op: "eq", value: "announced" }],
  },
  {
    label: "Done",
    conditions: [{ field: "state", op: "eq", value: "done" }],
  },
];

const tone: Record<string, string> = {
  draft: "neutral",
  announced: "info",
  done: "ok",
  cancelled: "neutral",
};

export default function EventsList() {
  const nav = useNavigate();
  const [events, setEvents] = useState<VenueEvent[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const f = filters[active];
    list<VenueEvent>("events_event", {
      filter: f.conditions.length ? f.conditions : undefined,
      order: [{ field: "starts_at", dir: "desc" }],
    }).then(setEvents);
  }, [active]);

  return (
    <div>
      <PageHeader
        title="Events"
        right={
          <ActionButton onClick={() => nav("/events/new")}>
            + New Event
          </ActionButton>
        }
      />

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {filters.map((f, i) => (
          <button
            key={f.label}
            onClick={() => setActive(i)}
            style={{
              padding: "6px 14px",
              borderRadius: 20,
              border: i === active ? "1px solid #6366f1" : "1px solid #d1d5db",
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

      {events.length === 0 ? (
        <Empty message="No events match this filter." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {events.map((e) => (
            <div
              key={e.id}
              onClick={() => nav(`/events/${e.id}`)}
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
                <strong style={{ fontSize: 15 }}>{e.name}</strong>
                <div style={{ color: "#6b7280", fontSize: 13, marginTop: 2 }}>
                  {formatDatetime(e.starts_at)} – {formatDatetime(e.ends_at)}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, color: "#6b7280" }}>
                  👥 {e.arrived_people}/{e.expected_people}
                </span>
                <StatusBadge label={e.state} tone={tone[e.state]} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
