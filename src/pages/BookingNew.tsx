import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { create, list } from "../api/client.ts";
import type { Booking, Stage } from "../api/types.ts";
import { ActionButton, PageHeader } from "../components/ui.tsx";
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
      if (rows.length > 0 && !stageId) setStageId(rows[0].id);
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

      const created = await create<Booking>(
        "venue_bookings_booking",
        fields,
      );
      nav(`/bookings/${created.id}`);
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
      <PageHeader title="New Booking" />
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
            <label style={labelStyle}>Stage *</label>
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              style={fieldStyle}
            >
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Performer name *</label>
            <input
              value={performer}
              onChange={(e) => setPerformer(e.target.value)}
              style={fieldStyle}
              placeholder="DJ PiPi"
            />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={fieldStyle}
                type="email"
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={fieldStyle}
                type="tel"
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Date *</label>
            <input
              value={day}
              onChange={(e) => setDay(e.target.value)}
              style={fieldStyle}
              type="date"
            />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Start *</label>
              <input
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                style={fieldStyle}
                type="time"
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>End *</label>
              <input
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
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
            Create Booking
          </ActionButton>
          <ActionButton onClick={() => nav("/bookings")} variant="secondary">
            Cancel
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
