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
      order: [
        { field: "day", dir: "asc" },
        { field: "start_minute", dir: "asc" },
      ],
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
      <h1 className="text-3xl font-bold tracking-tight">Welcome</h1>
      <p className="text-base-content/60 mt-1 mb-7">
        Manage your bookings, events and door — all in one place.
      </p>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <QuickAction icon="🎤" label="New Booking" onClick={() => nav("/bookings/new")} />
        <QuickAction icon="📅" label="New Event" onClick={() => nav("/events/new")} />
        <QuickAction icon="🚪" label="Door Check-in" onClick={() => nav("/door")} />
        <QuickAction icon="📋" label="All Bookings" onClick={() => nav("/bookings")} />
        <QuickAction icon="🎪" label="All Events" onClick={() => nav("/events")} />
      </div>

      {/* Upcoming bookings */}
      <section className="mb-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-3">
          Upcoming bookings
        </h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-base-content/50 py-4">No upcoming bookings.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {bookings.map((b) => (
              <div
                key={b.id}
                onClick={() => nav(`/bookings/${b.id}`)}
                className="card card-side bg-base-100 border border-base-200 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="card-body p-4 flex-row items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold leading-tight">{b.performer_name}</p>
                    <p className="text-xs text-base-content/60 mt-0.5">
                      {formatDate(b.day)} · {minutesToTime(b.start_minute)}–
                      {minutesToTime(b.end_minute)}
                    </p>
                  </div>
                  <StatusBadge label={b.state} tone={bookingTone[b.state]} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming events */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-3">
          Upcoming events
        </h2>
        {events.length === 0 ? (
          <p className="text-sm text-base-content/50 py-4">No upcoming events.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {events.map((e) => (
              <div
                key={e.id}
                onClick={() => nav(`/events/${e.id}`)}
                className="card card-side bg-base-100 border border-base-200 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="card-body p-4 flex-row items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold leading-tight">{e.name}</p>
                    <p className="text-xs text-base-content/60 mt-0.5">
                      {formatDatetime(e.starts_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-base-content/60">
                      {e.arrived_people}/{e.expected_people}
                    </span>
                    <StatusBadge label={e.state} tone={eventTone[e.state]} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
