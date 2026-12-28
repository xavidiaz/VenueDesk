import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { get, list, runAction } from "../api/client.ts";
import type { VenueEvent, ProgrammeItem, Attendee, EventSpace } from "../api/types.ts";
import { ActionButton, Empty, StatusBadge } from "../components/ui.tsx";
import { formatDatetime } from "../utils/time.ts";

const eventTone: Record<string, string> = {
  draft: "neutral",
  announced: "info",
  done: "ok",
  cancelled: "neutral",
};
const attendeeTone: Record<string, string> = {
  expected: "info",
  checked_in: "ok",
  cancelled: "neutral",
};

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [event, setEvent] = useState<VenueEvent | null>(null);
  const [programme, setProgramme] = useState<ProgrammeItem[]>([]);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [spaces, setSpaces] = useState<Map<string, string>>(new Map());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function reload() {
    if (!id) return;
    get<VenueEvent>("events_event", id).then(setEvent);
    list<ProgrammeItem>("events_programme_item", {
      filter: [{ field: "event_id", op: "eq", value: id }],
      order: [{ field: "starts_at", dir: "asc" }],
    }).then(setProgramme);
    list<Attendee>("events_attendee", {
      filter: [{ field: "event_id", op: "eq", value: id }],
      order: [{ field: "name", dir: "asc" }],
    }).then(setAttendees);
  }

  useEffect(() => {
    list<EventSpace>("events_space").then((rows) => {
      const m = new Map<string, string>();
      for (const s of rows) m.set(s.id, s.name);
      setSpaces(m);
    });
    reload();
  }, [id]);

  async function act(action: string) {
    if (!event) return;
    setBusy(true);
    setError("");
    try {
      await runAction<VenueEvent>("events_event", action, event.id);
      const fresh = await get<VenueEvent>("events_event", event.id);
      setEvent(fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  async function checkIn(attendeeId: string) {
    setBusy(true);
    setError("");
    try {
      await runAction("events_attendee", "check_in", attendeeId);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check-in failed");
    } finally {
      setBusy(false);
    }
  }

  if (!event) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold tracking-tight">{event.name}</h1>
        <StatusBadge label={event.state} tone={eventTone[event.state]} />
      </div>

      {/* Event info */}
      <div className="card bg-base-100 rounded-2xl shadow-sm mb-4">
        <div className="card-body p-5">
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <p className="font-semibold text-base-content/60 text-xs uppercase tracking-wide">Starts</p>
              <p className="mt-0.5">{formatDatetime(event.starts_at)}</p>
            </div>
            <div>
              <p className="font-semibold text-base-content/60 text-xs uppercase tracking-wide">Ends</p>
              <p className="mt-0.5">{formatDatetime(event.ends_at)}</p>
            </div>
            <div>
              <p className="font-semibold text-base-content/60 text-xs uppercase tracking-wide">Expected</p>
              <p className="mt-0.5 text-lg font-bold">{event.expected_people}</p>
            </div>
            <div>
              <p className="font-semibold text-base-content/60 text-xs uppercase tracking-wide">Arrived</p>
              <p className="mt-0.5 text-lg font-bold text-success">{event.arrived_people}</p>
            </div>
          </div>
          {event.notes && (
            <p className="text-sm text-base-content/70 whitespace-pre-wrap mt-3 pt-3 border-t border-base-200">
              {event.notes}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 mb-6">
        {event.state === "draft" && (
          <>
            <ActionButton onClick={() => act("announce")} disabled={busy}>Announce</ActionButton>
            <ActionButton onClick={() => act("cancel_draft")} variant="danger" disabled={busy}>
              Cancel Event
            </ActionButton>
          </>
        )}
        {event.state === "announced" && (
          <>
            <ActionButton onClick={() => act("mark_done")} disabled={busy}>Mark Done</ActionButton>
            <ActionButton onClick={() => act("cancel_announced")} variant="danger" disabled={busy}>
              Cancel Event
            </ActionButton>
          </>
        )}
        <ActionButton onClick={() => nav("/events")} variant="secondary">← Back</ActionButton>
      </div>

      {error && (
        <div role="alert" className="alert alert-error mb-4">
          <span>{error}</span>
        </div>
      )}

      {/* Programme */}
      <h2 className="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-3">
        Programme
      </h2>
      {programme.length === 0 ? (
        <Empty message="No programme items yet." />
      ) : (
        <div className="flex flex-col gap-2 mb-6">
          {programme.map((p) => (
            <div
              key={p.id}
              className="flex justify-between items-center p-3 bg-base-100 rounded-2xl shadow-sm text-sm"
            >
              <div>
                <span className="font-semibold">{p.title}</span>
                <span className="text-base-content/60 ml-2">— {p.presenter_name}</span>
              </div>
              <span className="text-base-content/60 text-xs shrink-0 ml-4">
                {spaces.get(p.space_id) ?? "—"} · {formatDatetime(p.starts_at)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Attendees */}
      <h2 className="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-3">
        Attendees ({attendees.length})
      </h2>
      {attendees.length === 0 ? (
        <Empty message="No attendees yet." />
      ) : (
        <div className="flex flex-col gap-2">
          {attendees.map((a) => (
            <div
              key={a.id}
              className={`flex justify-between items-center p-3 bg-base-100 rounded-2xl shadow-sm text-sm transition-colors ${
                a.state === "checked_in"
                  ? "border-success/40 bg-success/5"
                  : "border-base-200"
              }`}
            >
              <div>
                <span className="font-semibold">{a.name}</span>
                {a.party_size > 1 && (
                  <span className="text-base-content/60 ml-2">+{a.party_size - 1}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge
                  label={a.state.replace("_", " ")}
                  tone={attendeeTone[a.state]}
                />
                {a.state === "expected" && (
                  <ActionButton onClick={() => checkIn(a.id)} disabled={busy} size="sm">
                    Check in
                  </ActionButton>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
