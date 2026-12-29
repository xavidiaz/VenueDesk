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
  const [nameFilter, setNameFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    list<VenueEvent>("events_event", {
      filter: [{ field: "state", op: "eq", value: "announced" }],
      order: [{ field: "starts_at", dir: "asc" }],
    }).then((rows) => {
      setEvents(rows);
      if (rows.length > 0) setSelectedEvent(rows[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedEvent) { setAttendees([]); return; }
    list<Attendee>("events_attendee", {
      filter: [{ field: "event_id", op: "eq", value: selectedEvent }],
      order: [{ field: "name", dir: "asc" }],
    }).then(setAttendees);
  }, [selectedEvent]);

  async function checkIn(attendeeId: string) {
    setBusy(true);
    setFlash(null);
    try {
      await runAction("events_attendee", "check_in", attendeeId);
      const rows = await list<Attendee>("events_attendee", {
        filter: [{ field: "event_id", op: "eq", value: selectedEvent }],
        order: [{ field: "name", dir: "asc" }],
      });
      setAttendees(rows);
      const a = rows.find((x) => x.id === attendeeId);
      setFlash({ ok: true, msg: a ? `✓ ${a.name} checked in` : "✓ Checked in" });
    } catch (e) {
      setFlash({ ok: false, msg: e instanceof Error ? e.message : "Check-in failed" });
    } finally {
      setBusy(false);
    }
  }

  const filtered = nameFilter
    ? attendees.filter((a) =>
        a.name.toLowerCase().includes(nameFilter.toLowerCase()),
      )
    : attendees;

  const expected = attendees
    .filter((a) => a.state !== "cancelled")
    .reduce((s, a) => s + a.party_size, 0);
  const arrived = attendees
    .filter((a) => a.state === "checked_in")
    .reduce((s, a) => s + a.party_size, 0);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight mb-5">Door Check-in</h1>

      {events.length === 0 ? (
        <Empty message="No announced events. Announce an event first." />
      ) : (
        <>
          {/* Event selector */}
          <select
            aria-label="Event"
            value={selectedEvent}
            onChange={(e) => {
              setSelectedEvent(e.target.value);
              setNameFilter("");
              setFlash(null);
            }}
            className="select select-bordered w-full max-w-sm mb-5 rounded-xl"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} — {formatDatetime(e.starts_at)}
              </option>
            ))}
          </select>

          {/* Stats */}
          <div className="stats stats-horizontal shadow rounded-2xl w-full mb-5">
            <div className="stat">
              <div className="stat-title">Expected</div>
              <div className="stat-value text-primary">{expected}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Arrived</div>
              <div className="stat-value text-success">{arrived}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Remaining</div>
              <div className="stat-value text-warning">{expected - arrived}</div>
            </div>
          </div>

          {/* Flash */}
          {flash && (
            <div
              role="alert"
              className={`alert mb-4 ${flash.ok ? "alert-success" : "alert-error"}`}
            >
              <span>{flash.msg}</span>
            </div>
          )}

          {/* Search */}
          <input
            type="search"
            aria-label="Search attendees by name"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            placeholder="Search by name…"
            className="input input-bordered w-full max-w-sm mb-4 rounded-xl"
          />

          {/* Attendee list */}
          {filtered.length === 0 ? (
            <Empty
              message={nameFilter ? "No attendees match." : "No attendees on this event."}
            />
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((a) => (
                <div
                  key={a.id}
                  className={`flex justify-between items-center p-3 rounded-2xl text-sm transition-colors ${
                    a.state === "checked_in"
                      ? "bg-success/5 border-success/40"
                      : "bg-base-100 border-base-200"
                  }`}
                >
                  <div>
                    <span className="font-semibold">{a.name}</span>
                    {a.party_size > 1 && (
                      <span className="text-base-content/60 ml-2">
                        ({a.party_size} people)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={a.state.replace("_", " ")}
                      tone={attendeeTone[a.state]}
                    />
                    {a.state === "expected" && (
                      <ActionButton onClick={() => checkIn(a.id)} disabled={busy} size="sm">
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
