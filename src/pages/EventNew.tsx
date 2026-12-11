import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { create, list } from "../api/client.ts";
import type { EventCategory, VenueEvent } from "../api/types.ts";
import { ActionButton, PageHeader } from "../components/ui.tsx";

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
      if (rows.length > 0 && !categoryId) setCategoryId(rows[0].id);
    });
    const today = new Date().toISOString().slice(0, 10);
    setStartsDate(today);
    setEndsDate(today);
  }, []);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const starts_at = `${startsDate}T${startsTime}:00Z`;
      const ends_at = `${endsDate}T${endsTime}:00Z`;
      const fields: Record<string, unknown> = {
        name,
        category_id: categoryId,
        starts_at,
        ends_at,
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

  const fieldStyle = {
    width: "100%",
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box" as const,
  };
  const labelStyle = {
    display: "block",
    marginBottom: 4,
    fontSize: 13,
    fontWeight: 600 as const,
    color: "#374151",
  };

  return (
    <div>
      <PageHeader title="New Event" />
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          padding: 24,
          maxWidth: 480,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Event name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={fieldStyle}
              placeholder="Rust for beginners"
            />
          </div>
          <div>
            <label style={labelStyle}>Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              style={fieldStyle}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Start date *</label>
              <input
                value={startsDate}
                onChange={(e) => setStartsDate(e.target.value)}
                style={fieldStyle}
                type="date"
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Start time *</label>
              <input
                value={startsTime}
                onChange={(e) => setStartsTime(e.target.value)}
                style={fieldStyle}
                type="time"
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>End date *</label>
              <input
                value={endsDate}
                onChange={(e) => setEndsDate(e.target.value)}
                style={fieldStyle}
                type="date"
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>End time *</label>
              <input
                value={endsTime}
                onChange={(e) => setEndsTime(e.target.value)}
                style={fieldStyle}
                type="time"
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ ...fieldStyle, minHeight: 60, resize: "vertical" }}
            />
          </div>
        </div>

        {error && (
          <p style={{ color: "#ef4444", marginTop: 12, fontSize: 14 }}>
            {error}
          </p>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <ActionButton onClick={submit} disabled={busy}>
            Create Event
          </ActionButton>
          <ActionButton onClick={() => nav("/events")} variant="secondary">
            Cancel
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
