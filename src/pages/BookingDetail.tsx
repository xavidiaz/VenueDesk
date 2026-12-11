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
      await runAction<Booking>("venue_bookings_booking", action, booking.id);
      const fresh = await get<Booking>("venue_bookings_booking", booking.id);
      setBooking(fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  if (!booking) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={booking.performer_name}
        right={<StatusBadge label={booking.state} tone={tone[booking.state]} />}
      />

      {/* Detail card */}
      <div className="card bg-base-100 shadow-sm border border-base-200 mb-5">
        <div className="card-body p-5">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="font-semibold text-base-content/60">Stage</dt>
            <dd>{stageName}</dd>
            <dt className="font-semibold text-base-content/60">Date</dt>
            <dd>{formatDate(booking.day)}</dd>
            <dt className="font-semibold text-base-content/60">Time</dt>
            <dd>
              {minutesToTime(booking.start_minute)}–
              {minutesToTime(booking.end_minute)}
            </dd>
            {booking.performer_email && (
              <>
                <dt className="font-semibold text-base-content/60">Email</dt>
                <dd>{booking.performer_email}</dd>
              </>
            )}
            {booking.performer_phone && (
              <>
                <dt className="font-semibold text-base-content/60">Phone</dt>
                <dd>{booking.performer_phone}</dd>
              </>
            )}
            {booking.notes && (
              <>
                <dt className="font-semibold text-base-content/60">Notes</dt>
                <dd className="whitespace-pre-wrap">{booking.notes}</dd>
              </>
            )}
          </dl>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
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
        <div role="alert" className="alert alert-error mt-4">
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
