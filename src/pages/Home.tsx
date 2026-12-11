import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { list } from "../api/client.ts";
import type { Booking, VenueEvent } from "../api/types.ts";
import { QuickAction, StatusBadge } from "../components/ui.tsx";
import { formatDate, minutesToTime, formatDatetime } from "../utils/time.ts";

const bookingTone: Record<string, string> = {
  requested: "info",
  confirmed: "warn",
  played: "ok",
  cancelled: "neutral",
};
const eventTone: Record<string, string> = {
  draft: "neutral",
  announced: "info",
  done: "ok",
  cancelled: "neutral",
};

export default function Home() {
  const nav = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<VenueEvent[]>([]);

  useEffect(() => {
    list<Booking>("venue_bookings_booking", {
      filter: [{ field: "state", op: "ne", value: "cancelled" }],
      order: [{ field: "day", dir: "asc" }, { field: "start_minute", dir: "asc" }],
      limit: 5,
    }).then(setBookings);
    list<VenueEvent>("events_event", {
      filter: [
        { field: "state", op: "ne", value: "cancelled" },
        { field: "state", op: "ne", value: "done" },
      ],
      order: [{ field: "starts_at", dir: "asc" }],
      limit: 5,
    }).then(setEvents);
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: 26, fontWeight: 800, margin: "0 0 8px" }}>
        Welcome to VenueDesk
      </h1>
      <p style={{ color: "#6b7280", margin: "0 0 28px", fontSize: 15 }}>
        Manage your bookings, events and door — all in one place.
      </p>

      {/* Quick actions — ~5, as Mikael recommended */}
      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 36,
        }}
      >
        <QuickAction
          icon="🎤"
          label="New Booking"
          onClick={() => nav("/bookings/new")}
          color="#6366f1"
        />
        <QuickAction
          icon="📅"
          label="New Event"
          onClick={() => nav("/events/new")}
          color="#8b5cf6"
        />
        <QuickAction
          icon="🚪"
          label="Door Check-in"
          onClick={() => nav("/door")}
          color="#10b981"
        />
        <QuickAction
          icon="📋"
          label="All Bookings"
          onClick={() => nav("/bookings")}
          color="#f59e0b"
        />
        <QuickAction
          icon="🎪"
          label="All Events"
          onClick={() => nav("/events")}
          color="#ef4444"
        />
      </div>

      {/* Upcoming bookings */}
      <section style={{ marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 12px" }}>
          Upcoming bookings
        </h3>
        {bookings.length === 0 ? (
          <p style={{ color: "#9ca3af", fontSize: 14 }}>
            No upcoming bookings.
          </p>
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
                  padding: "12px 16px",
                  background: "#fff",
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  cursor: "pointer",
                }}
              >
                <div>
                  <strong>{b.performer_name}</strong>
                  <span style={{ color: "#6b7280", marginLeft: 8, fontSize: 13 }}>
                    {formatDate(b.day)} · {minutesToTime(b.start_minute)}–
                    {minutesToTime(b.end_minute)}
                  </span>
                </div>
                <StatusBadge label={b.state} tone={bookingTone[b.state]} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming events */}
      <section>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 12px" }}>
          Upcoming events
        </h3>
        {events.length === 0 ? (
          <p style={{ color: "#9ca3af", fontSize: 14 }}>No upcoming events.</p>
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
                  padding: "12px 16px",
                  background: "#fff",
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  cursor: "pointer",
                }}
              >
                <div>
                  <strong>{e.name}</strong>
                  <span style={{ color: "#6b7280", marginLeft: 8, fontSize: 13 }}>
                    {formatDatetime(e.starts_at)}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, color: "#6b7280" }}>
                    {e.arrived_people}/{e.expected_people}
                  </span>
                  <StatusBadge label={e.state} tone={eventTone[e.state]} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
