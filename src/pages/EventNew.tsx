import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { create, list } from "../api/client.ts";
import type { EventCategory, VenueEvent } from "../api/types.ts";
import { ActionButton, Field, PageHeader } from "../components/ui.tsx";

export default function EventNew() {
  const nav = useNavigate();
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [startsDate, setStartsDate] = useState("");
  const [startsTime, setStartsTime] = useState("18:00");
  const [endsDate, setEndsDate] = useState("");
  const [endsTime, setEndsTime] = useState("22:00");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    list<EventCategory>("events_category", {
      filter: [{ field: "active", op: "eq", value: true }],
    }).then((rows) => {
      setCategories(rows);
      if (rows.length > 0) setCategoryId(rows[0].id);
    });
    const t = new Date().toISOString().slice(0, 10);
    setStartsDate(t);
    setEndsDate(t);
  }, []);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const fields: Record<string, unknown> = {
        name,
        category_id: categoryId,
        starts_at: `${startsDate}T${startsTime}:00Z`,
        ends_at: `${endsDate}T${endsTime}:00Z`,
      };
      if (notes) fields.notes = notes;
      const created = await create<VenueEvent>("events_event", fields);
      nav(`/events/${created.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="New Event" />

      <div className="card bg-base-100 shadow-sm border border-base-200 max-w-lg">
        <div className="card-body p-5 gap-4">
          <Field label="Event name *">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input input-bordered w-full"
              placeholder="Rust for beginners"
            />
          </Field>

          <Field label="Category *">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="select select-bordered w-full"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date *">
              <input
                value={startsDate}
                onChange={(e) => setStartsDate(e.target.value)}
                className="input input-bordered w-full"
                type="date"
              />
            </Field>
            <Field label="Start time *">
              <input
                value={startsTime}
                onChange={(e) => setStartsTime(e.target.value)}
                className="input input-bordered w-full"
                type="time"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="End date *">
              <input
                value={endsDate}
                onChange={(e) => setEndsDate(e.target.value)}
                className="input input-bordered w-full"
                type="date"
              />
            </Field>
            <Field label="End time *">
              <input
                value={endsTime}
                onChange={(e) => setEndsTime(e.target.value)}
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
                "Create Event"
              )}
            </ActionButton>
            <ActionButton onClick={() => nav("/events")} variant="secondary">
              Cancel
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
