import { useState } from "react";
import { runAction } from "../api/client";
import type { Booking } from "../api/types";
import { BOOKING_STATE_TONES } from "../utils/booking";
import { formatDate, minutesToTime } from "../utils/time";
import { ActionButton, StatusBadge } from "./ui";

interface BookingDetailPanelProps {
  booking: Booking;
  stageName: string;
  onStateChanged: () => void;
  onEdit: () => void;
  overlappingBookings?: Booking[];
}

export default function BookingDetailPanel({
  booking,
  stageName,
  onStateChanged,
  onEdit,
  overlappingBookings = [],
}: BookingDetailPanelProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function act(action: string, confirmMsg?: string) {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    setBusy(true);
    setError("");
    try {
      await runAction("venue_bookings_booking", action, booking.id);
      onStateChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  const editable =
    booking.state === "requested" || booking.state === "confirmed";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">{booking.performer_name}</h2>
        <StatusBadge
          label={booking.state}
          tone={BOOKING_STATE_TONES[booking.state]}
        />
      </div>

      <div className="card bg-base-100 rounded-2xl shadow-sm mb-5">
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
            <dt className="font-semibold text-base-content/60">Performer</dt>
            <dd>{booking.performer_name}</dd>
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

      {/* VB-6 AC-4: overlap warning */}
      {overlappingBookings.length > 0 && (
        <div className="alert alert-warning mb-4 text-sm">
          {overlappingBookings.map((ob) => (
            <p key={ob.id}>
              Overlaps with {ob.performer_name} at {minutesToTime(ob.start_minute)}–{minutesToTime(ob.end_minute)}
            </p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {booking.state === "requested" && (
          <>
            <ActionButton onClick={() => act("confirm")} disabled={busy}>
              Confirm
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_requested", "Cancel this booking? It can no longer be changed afterwards.")}
              variant="danger"
              disabled={busy}
            >
              Cancel
            </ActionButton>
          </>
        )}
        {booking.state === "confirmed" && (
          <>
            <ActionButton onClick={() => act("mark_played", "Mark this booking as played?")} disabled={busy}>
              Mark Played
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_confirmed", "Cancel this booking? It can no longer be changed afterwards.")}
              variant="danger"
              disabled={busy}
            >
              Cancel
            </ActionButton>
          </>
        )}
        {editable && (
          <ActionButton onClick={onEdit} variant="secondary">
            Edit
          </ActionButton>
        )}
      </div>

      {error && (
        <div role="alert" className="alert alert-error mt-4">
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
