import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { get, runAction } from "../api/client.ts";
import type { Booking, Stage } from "../api/types.ts";
import { ActionButton, PageHeader, StatusBadge } from "../components/ui.tsx";
import { formatDate, minutesToTime } from "../utils/time.ts";

const tone: Record<string, string> = {
  requested: "info",
  confirmed: "warn",
  played: "ok",
  cancelled: "neutral",
};

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [stageName, setStageName] = useState("—");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    get<Booking>("venue_bookings_booking", id).then((b) => {
      setBooking(b);
      get<Stage>("venue_bookings_stage", b.stage_id).then((s) =>
        setStageName(s.name),
      );
    });
  }, [id]);

  async function act(action: string) {
    if (!booking) return;
    setBusy(true);
    setError("");
    try {
      await runAction<Booking>(
        "venue_bookings_booking",
        action,
        booking.id,
      );
      const fresh = await get<Booking>("venue_bookings_booking", booking.id);
      setBooking(fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  if (!booking) return <p>Loading…</p>;

  return (
    <div>
      <PageHeader
        title={booking.performer_name}
        right={<StatusBadge label={booking.state} tone={tone[booking.state]} />}
      />

      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          padding: 24,
          marginBottom: 20,
        }}
      >
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "120px 1fr",
            gap: "10px 16px",
            margin: 0,
            fontSize: 14,
          }}
        >
          <dt style={{ color: "#6b7280", fontWeight: 600 }}>Stage</dt>
          <dd style={{ margin: 0 }}>{stageName}</dd>
          <dt style={{ color: "#6b7280", fontWeight: 600 }}>Date</dt>
          <dd style={{ margin: 0 }}>{formatDate(booking.day)}</dd>
          <dt style={{ color: "#6b7280", fontWeight: 600 }}>Time</dt>
          <dd style={{ margin: 0 }}>
            {minutesToTime(booking.start_minute)}–
            {minutesToTime(booking.end_minute)}
          </dd>
          {booking.performer_email && (
            <>
              <dt style={{ color: "#6b7280", fontWeight: 600 }}>Email</dt>
              <dd style={{ margin: 0 }}>{booking.performer_email}</dd>
            </>
          )}
          {booking.performer_phone && (
            <>
              <dt style={{ color: "#6b7280", fontWeight: 600 }}>Phone</dt>
              <dd style={{ margin: 0 }}>{booking.performer_phone}</dd>
            </>
          )}
          {booking.notes && (
            <>
              <dt style={{ color: "#6b7280", fontWeight: 600 }}>Notes</dt>
              <dd style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                {booking.notes}
              </dd>
            </>
          )}
        </dl>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10 }}>
        {booking.state === "requested" && (
          <>
            <ActionButton onClick={() => act("confirm")} disabled={busy}>
              Confirm
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_requested")}
              variant="danger"
              disabled={busy}
            >
              Cancel
            </ActionButton>
          </>
        )}
        {booking.state === "confirmed" && (
          <>
            <ActionButton onClick={() => act("mark_played")} disabled={busy}>
              Mark Played
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_confirmed")}
              variant="danger"
              disabled={busy}
            >
              Cancel
            </ActionButton>
          </>
        )}
        <ActionButton onClick={() => nav("/bookings")} variant="secondary">
          ← Back
        </ActionButton>
      </div>

      {error && (
        <p style={{ color: "#ef4444", marginTop: 12, fontSize: 14 }}>
          {error}
        </p>
      )}
    </div>
  );
}
