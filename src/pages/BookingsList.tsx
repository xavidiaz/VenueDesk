import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { list } from "../api/client.ts";
import type { FilterCondition } from "../api/client.ts";
import type { Booking, Stage } from "../api/types.ts";
import { ActionButton, Empty, FilterTabs, PageHeader, StatusBadge } from "../components/ui.tsx";
import { formatDate, minutesToTime, today } from "../utils/time.ts";

const filters: { label: string; conditions: FilterCondition[] }[] = [
  { label: "All", conditions: [] },
  { label: "Today", conditions: [{ field: "day", op: "eq", value: today() }] },
  {
    label: "Coming up",
    conditions: [
      { field: "day", op: "gte", value: today() },
      { field: "state", op: "ne", value: "cancelled" },
    ],
  },
  { label: "Requested", conditions: [{ field: "state", op: "eq", value: "requested" }] },
  { label: "Confirmed", conditions: [{ field: "state", op: "eq", value: "confirmed" }] },
];

const tone: Record<string, string> = {
  requested: "info",
  confirmed: "warn",
  played: "ok",
  cancelled: "neutral",
};

export default function BookingsList() {
  const nav = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stages, setStages] = useState<Map<string, string>>(new Map());
  const [active, setActive] = useState(2);

  useEffect(() => {
    list<Stage>("venue_bookings_stage").then((rows) => {
      const m = new Map<string, string>();
      for (const s of rows) m.set(s.id, s.name);
      setStages(m);
    });
  }, []);

  useEffect(() => {
    const f = filters[active];
    list<Booking>("venue_bookings_booking", {
      filter: f.conditions.length ? f.conditions : undefined,
      order: [
        { field: "day", dir: "asc" },
        { field: "start_minute", dir: "asc" },
      ],
    }).then(setBookings);
  }, [active]);

  return (
    <div>
      <PageHeader
        title="Bookings"
        right={
          <ActionButton onClick={() => nav("/bookings/new")}>+ New</ActionButton>
        }
      />

      <FilterTabs filters={filters} active={active} onChange={setActive} />

      {bookings.length === 0 ? (
        <Empty message="No bookings match this filter." />
      ) : (
        <div className="flex flex-col gap-2">
          {bookings.map((b) => (
            <div
              key={b.id}
              onClick={() => nav(`/bookings/${b.id}`)}
              className="card card-side bg-base-100 border border-base-200 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="card-body p-4 flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{b.performer_name}</p>
                  <p className="text-xs text-base-content/60 mt-0.5">
                    {stages.get(b.stage_id) ?? "—"} · {formatDate(b.day)} ·{" "}
                    {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                  </p>
                </div>
                <StatusBadge label={b.state} tone={tone[b.state]} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
