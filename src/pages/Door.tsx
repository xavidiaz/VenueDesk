import { useEffect, useState } from "react";
import { list, runAction } from "../api/client.ts";
import type { VenueEvent, Attendee } from "../api/types.ts";
import { ActionButton, Empty, StatusBadge } from "../components/ui.tsx";
import { formatDatetime } from "../utils/time.ts";

const attendeeTone: Record<string, string> = {
  expected: "info",
  checked_in: "ok",
  cancelled: "neutral",
};

export default function Door() {
  const [events, setEvents] = useState<VenueEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>("");
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState("");

  // Load active events
  useEffect(() => {
    list<VenueEvent>("events_event", {
      filter: "state = announced",
      order: "starts_at asc",
    }).then((r) => {
      setEvents(r.rows);
      if (r.rows.length > 0 && !selectedEvent) {
        setSelectedEvent(r.rows[0].id);
      }
    });
  }, []);

  // Load attendees when event changes
  useEffect(() => {
    if (!selectedEvent) {
      setAttendees([]);
      return;
    }
    list<Attendee>("events_attendee", {
      filter: `event_id = "${selectedEvent}"`,
      order: "name asc",
    }).then((r) => setAttendees(r.rows));
  }, [selectedEvent]);

  async function checkIn(attendeeId: string) {
    setBusy(true);
    setFlash("");
    try {
      await runAction("events_attendee", "check_in", attendeeId);
      // Refresh attendees
      const r = await list<Attendee>("events_attendee", {
        filter: `event_id = "${selectedEvent}"`,
        order: "name asc",
      });
      setAttendees(r.rows);
      const a = r.rows.find((x) => x.id === attendeeId);
      if (a) setFlash(`✓ ${a.name} checked in`);
    } catch (e) {
      setFlash(e instanceof Error ? e.message : "Check-in failed");
    } finally {
      setBusy(false);
    }
  }

  const filtered = search
    ? attendees.filter((a) =>
        a.name.toLowerCase().includes(search.toLowerCase()),
      )
    : attendees;

  const event = events.find((e) => e.id === selectedEvent);
  const expected = attendees
    .filter((a) => a.state !== "cancelled")
    .reduce((s, a) => s + a.party_size, 0);
  const arrived = attendees
    .filter((a) => a.state === "checked_in")
    .reduce((s, a) => s + a.party_size, 0);

  return (
    <div>
      <h2
        style={{
          fontSize: 22,
          fontWeight: 800,
          margin: "0 0 20px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        🚪 Door Check-in
      </h2>

      {/* Event selector */}
      {events.length === 0 ? (
        <Empty message="No announced events. Announce an event first." />
      ) : (
        <>
          <div style={{ marginBottom: 16 }}>
            <select
              value={selectedEvent}
              onChange={(e) => {
                setSelectedEvent(e.target.value);
                setSearch("");
                setFlash("");
              }}
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #d1d5db",
                fontSize: 15,
                fontWeight: 600,
                width: "100%",
                maxWidth: 400,
              }}
            >
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} — {formatDatetime(e.starts_at)}
                </option>
              ))}
            </select>
          </div>

          {/* Stats bar */}
          {event && (
            <div
              style={{
                display: "flex",
                gap: 24,
                padding: "14px 20px",
                background: "#fff",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                marginBottom: 16,
                fontSize: 14,
              }}
            >
              <div>
                <span style={{ color: "#6b7280" }}>Expected</span>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{expected}</div>
              </div>
              <div>
                <span style={{ color: "#6b7280" }}>Arrived</span>
                <div
                  style={{ fontSize: 24, fontWeight: 800, color: "#059669" }}
                >
                  {arrived}
                </div>
              </div>
              <div>
                <span style={{ color: "#6b7280" }}>Remaining</span>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#f59e0b" }}>
                  {expected - arrived}
                </div>
              </div>
            </div>
          )}

          {/* Flash message */}
          {flash && (
            <div
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                background: flash.startsWith("✓") ? "#d1fae5" : "#fee2e2",
                color: flash.startsWith("✓") ? "#065f46" : "#991b1b",
                fontWeight: 600,
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              {flash}
            </div>
          )}

          {/* Search */}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name…"
            style={{
              width: "100%",
              maxWidth: 400,
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #d1d5db",
              fontSize: 14,
              marginBottom: 16,
              boxSizing: "border-box",
            }}
          />

          {/* Attendee list */}
          {filtered.length === 0 ? (
            <Empty
              message={
                search ? "No attendees match." : "No attendees on this event."
              }
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {filtered.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 16px",
                    background: "#fff",
                    borderRadius: 10,
                    border:
                      a.state === "checked_in"
                        ? "1px solid #a7f3d0"
                        : "1px solid #e5e7eb",
                    fontSize: 14,
                  }}
                >
                  <div>
                    <strong>{a.name}</strong>
                    {a.party_size > 1 && (
                      <span style={{ color: "#6b7280", marginLeft: 6 }}>
                        ({a.party_size} people)
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <StatusBadge
                      label={a.state.replace("_", " ")}
                      tone={attendeeTone[a.state]}
                    />
                    {a.state === "expected" && (
                      <ActionButton
                        onClick={() => checkIn(a.id)}
                        disabled={busy}
                        style={{ padding: "6px 16px", fontSize: 13 }}
                      >
                        ✓ Check in
                      </ActionButton>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
