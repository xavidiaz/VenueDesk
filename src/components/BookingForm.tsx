import { useState } from "react";
import { create, update } from "../api/client";
import type { Booking, Stage } from "../api/types";
import { useOverlapCheck } from "../hooks/useOverlapCheck";
import { minutesToTime, timeToMinutes, today } from "../utils/time";
import { ActionButton, Field } from "./ui";

interface BookingFormProps {
  stages: Stage[];
  booking?: Booking;
  onSaved: (b: Booking) => void;
  onCancel: () => void;
}

export default function BookingForm({
  stages,
  booking,
  onSaved,
  onCancel,
}: BookingFormProps) {
  const editMode = !!booking;

  const [stageId, setStageId] = useState(
    booking?.stage_id ?? stages[0]?.id ?? "",
  );
  const [performer, setPerformer] = useState(booking?.performer_name ?? "");
  const [email, setEmail] = useState(booking?.performer_email ?? "");
  const [phone, setPhone] = useState(booking?.performer_phone ?? "");
  const [day, setDay] = useState(booking?.day ?? today());
  const [startTime, setStartTime] = useState(
    booking ? minutesToTime(booking.start_minute) : "21:00",
  );
  const [endTime, setEndTime] = useState(
    booking ? minutesToTime(booking.end_minute) : "23:00",
  );
  const [notes, setNotes] = useState(booking?.notes ?? "");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const startMinute = timeToMinutes(startTime);
  const endMinute = timeToMinutes(endTime);

  // D-004: ends_after_start — disable submit when end <= start
  const endsAfterStartError = endMinute <= startMinute;

  // VB-2: no_double_booking — advisory warning via overlap hook
  const { overlapping } = useOverlapCheck({
    stageId: stageId || undefined,
    day: day || undefined,
    startMinute,
    endMinute,
    excludeBookingId: booking?.id,
  });

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const fields: Record<string, unknown> = {
        stage_id: stageId,
        performer_name: performer,
        performer_email: email || null,
        performer_phone: phone || null,
        day,
        start_minute: startMinute,
        end_minute: endMinute,
        notes: notes || null,
      };

      let result: Booking;
      if (editMode) {
        result = await update<Booking>(
          "venue_bookings_booking",
          booking!.id,
          fields,
        );
      } else {
        result = await create<Booking>("venue_bookings_booking", fields);
      }
      onSaved(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Field label="Stage">
        <select
          className="select select-bordered w-full"
          value={stageId}
          onChange={(e) => setStageId(e.target.value)}
        >
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Performer name">
        <input
          type="text"
          className="input input-bordered w-full"
          value={performer}
          onChange={(e) => setPerformer(e.target.value)}
          required
        />
      </Field>

      <Field label="Performer email">
        <input
          type="email"
          className="input input-bordered w-full"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>

      <Field label="Performer phone">
        <input
          type="tel"
          className="input input-bordered w-full"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Field>

      <Field label="Date">
        <input
          type="date"
          className="input input-bordered w-full"
          value={day}
          onChange={(e) => setDay(e.target.value)}
        />
      </Field>

      <Field label="Start time">
        <input
          type="time"
          className="input input-bordered w-full"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
      </Field>

      <Field label="End time">
        <input
          type="time"
          className="input input-bordered w-full"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
        {endsAfterStartError && (
          <p className="text-error text-sm mt-1">
            End time must be after start time.
          </p>
        )}
        {!endsAfterStartError && overlapping && (
          <p className="text-warning text-sm mt-1">
            This stage is already booked at that time.
          </p>
        )}
      </Field>

      <Field label="Notes">
        <textarea
          className="textarea textarea-bordered w-full"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </Field>

      {error && (
        <p className="text-error text-sm" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <ActionButton variant="secondary" onClick={onCancel}>
          Cancel
        </ActionButton>
        <ActionButton
          onClick={submit}
          disabled={endsAfterStartError || busy || !performer}
        >
          {busy ? "Saving…" : editMode ? "Update" : "Create"}
        </ActionButton>
      </div>
    </div>
  );
}
