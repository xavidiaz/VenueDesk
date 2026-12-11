import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { create, list } from "../api/client.ts";
import type { Booking, Stage } from "../api/types.ts";
import { ActionButton, Field, PageHeader } from "../components/ui.tsx";
import { today } from "../utils/time.ts";

export default function BookingNew() {
  const nav = useNavigate();
  const [stages, setStages] = useState<Stage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [stageId, setStageId] = useState("");
  const [performer, setPerformer] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [day, setDay] = useState(today());
  const [startTime, setStartTime] = useState("21:00");
  const [endTime, setEndTime] = useState("23:00");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    list<Stage>("venue_bookings_stage", {
      filter: [{ field: "active", op: "eq", value: true }],
    }).then((rows) => {
      setStages(rows);
      if (rows.length > 0) setStageId(rows[0].id);
    });
  }, []);

  function timeToMinutes(t: string): number {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const fields: Record<string, unknown> = {
        stage_id: stageId,
        performer_name: performer,
        day,
        start_minute: timeToMinutes(startTime),
        end_minute: timeToMinutes(endTime),
      };
      if (email) fields.performer_email = email;
      if (phone) fields.performer_phone = phone;
      if (notes) fields.notes = notes;
      const created = await create<Booking>("venue_bookings_booking", fields);
      nav(`/bookings/${created.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="New Booking" />

      <div className="card bg-base-100 shadow-sm border border-base-200 max-w-lg">
        <div className="card-body p-5 gap-4">
          <Field label="Stage *">
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className="select select-bordered w-full"
            >
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Performer name *">
            <input
              value={performer}
              onChange={(e) => setPerformer(e.target.value)}
              className="input input-bordered w-full"
              placeholder="DJ PiPi"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Email">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input input-bordered w-full"
                type="email"
              />
            </Field>
            <Field label="Phone">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input input-bordered w-full"
                type="tel"
              />
            </Field>
          </div>

          <Field label="Date *">
            <input
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="input input-bordered w-full"
              type="date"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start *">
              <input
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="input input-bordered w-full"
                type="time"
              />
            </Field>
            <Field label="End *">
              <input
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="input input-bordered w-full"
                type="time"
              />
            </Field>
          </div>

          <Field label="Notes">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="textarea textarea-bordered w-full"
              rows={3}
            />
          </Field>

          {error && (
            <div role="alert" className="alert alert-error">
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <ActionButton onClick={submit} disabled={busy}>
              {busy ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                "Create Booking"
              )}
            </ActionButton>
            <ActionButton onClick={() => nav("/bookings")} variant="secondary">
              Cancel
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
