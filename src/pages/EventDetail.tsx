import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { get, list, runAction } from "../api/client.ts";
import type {
  VenueEvent,
  ProgrammeItem,
  Attendee,
  EventSpace,
} from "../api/types.ts";
import { ActionButton, PageHeader, StatusBadge, Empty } from "../components/ui.tsx";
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
      await runAction<VenueEvent>(
        "events_event",
        action,
        event.id,
      );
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

  if (!event) return <p>Loading…</p>;

  return (
    <div>
      <PageHeader
        title={event.name}
        right={<StatusBadge label={event.state} tone={eventTone[event.state]} />}
      />

      {/* Event info */}
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          padding: 24,
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", gap: 32, flexWrap: "wrap", fontSize: 14 }}>
          <div>
            <span style={{ color: "#6b7280", fontWeight: 600 }}>Starts</span>
            <div>{formatDatetime(event.starts_at)}</div>
          </div>
          <div>
            <span style={{ color: "#6b7280", fontWeight: 600 }}>Ends</span>
            <div>{formatDatetime(event.ends_at)}</div>
          </div>
          <div>
            <span style={{ color: "#6b7280", fontWeight: 600 }}>Expected</span>
            <div>{event.expected_people}</div>
          </div>
          <div>
            <span style={{ color: "#6b7280", fontWeight: 600 }}>Arrived</span>
            <div style={{ fontWeight: 700, color: "#059669" }}>
              {event.arrived_people}
            </div>
          </div>
        </div>
        {event.notes && (
          <p style={{ marginTop: 12, color: "#6b7280", whiteSpace: "pre-wrap" }}>
            {event.notes}
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        {event.state === "draft" && (
          <>
            <ActionButton onClick={() => act("announce")} disabled={busy}>
              Announce
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_draft")}
              variant="danger"
              disabled={busy}
            >
              Cancel Event
            </ActionButton>
          </>
        )}
        {event.state === "announced" && (
          <>
            <ActionButton onClick={() => act("mark_done")} disabled={busy}>
              Mark Done
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_announced")}
              variant="danger"
              disabled={busy}
            >
              Cancel Event
            </ActionButton>
          </>
        )}
        <ActionButton onClick={() => nav("/events")} variant="secondary">
          ← Back
        </ActionButton>
      </div>

      {error && (
        <p style={{ color: "#ef4444", marginBottom: 16, fontSize: 14 }}>
          {error}
        </p>
      )}

      {/* Programme */}
      <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 12px" }}>
        Programme
      </h3>
      {programme.length === 0 ? (
        <Empty message="No programme items yet." />
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            marginBottom: 28,
          }}
        >
          {programme.map((p) => (
            <div
              key={p.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 16px",
                background: "#fff",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                fontSize: 14,
              }}
            >
              <div>
                <strong>{p.title}</strong> — {p.presenter_name}
              </div>
              <span style={{ color: "#6b7280" }}>
                {spaces.get(p.space_id) ?? "—"} ·{" "}
                {formatDatetime(p.starts_at)}–{formatDatetime(p.ends_at)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Attendees */}
      <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 12px" }}>
        Attendees ({attendees.length})
      </h3>
      {attendees.length === 0 ? (
        <Empty message="No attendees yet." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {attendees.map((a) => (
            <div
              key={a.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 16px",
                background: "#fff",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                fontSize: 14,
              }}
            >
              <div>
                <strong>{a.name}</strong>
                {a.party_size > 1 && (
                  <span style={{ color: "#6b7280", marginLeft: 6 }}>
                    +{a.party_size - 1}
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
                    style={{ padding: "4px 12px", fontSize: 12 }}
                  >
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
