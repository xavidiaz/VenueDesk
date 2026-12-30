import { useState } from "react";
import { runAction } from "../api/client";
import type { Booking } from "../api/types";
import { BOOKING_STATE_TONES, BOOKING_STATE_LABELS, getDisplayState } from "../utils/booking";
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

  async function act(action: string) {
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

  const ds = getDisplayState(booking);
  const editable = ds === "requested" || ds === "confirmed";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">{booking.performer_name}</h2>
        <StatusBadge
          label={BOOKING_STATE_LABELS[ds]}
          tone={BOOKING_STATE_TONES[ds]}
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
            <ActionButton onClick={() => act("confirm")} disabled={busy} loading={busy}>
              Confirm
            </ActionButton>
            <ActionButton
              onClick={() => act("cancel_requested")}
              variant="danger"
              disabled={busy}
              loading={busy}
            >
              Cancel
            </ActionButton>
          </>
        )}
        {ds === "confirmed" && (
          <>
            <ActionButton
              onClick={() => act("cancel_confirmed")}
              variant="danger"
              disabled={busy}
              loading={busy}
            >
              Cancel
            </ActionButton>
          </>
        )}
        {ds === "auto_played" && (
          <ActionButton onClick={() => act("no_show")} disabled={busy} loading={busy}>
            Mark No-show
          </ActionButton>
        )}
        {ds === "no_show" && (
          <ActionButton onClick={() => act("undo_no_show")} disabled={busy} loading={busy}>
            Undo No-show
          </ActionButton>
        )}
        {ds === "played" && (
          <ActionButton onClick={() => act("undo_played")} disabled={busy} loading={busy}>
            Undo Played
          </ActionButton>
        )}
        {ds === "cancelled" && (
          <ActionButton onClick={() => act("undo_cancel")} disabled={busy} loading={busy}>
            Undo Cancel
          </ActionButton>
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
