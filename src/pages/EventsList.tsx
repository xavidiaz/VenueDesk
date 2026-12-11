import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { list } from "../api/client.ts";
import type { FilterCondition } from "../api/client.ts";
import type { VenueEvent } from "../api/types.ts";
import { ActionButton, Empty, FilterTabs, PageHeader, StatusBadge } from "../components/ui.tsx";
import { formatDatetime } from "../utils/time.ts";

const filters: { label: string; conditions: FilterCondition[] }[] = [
  { label: "All", conditions: [] },
  { label: "Draft", conditions: [{ field: "state", op: "eq", value: "draft" }] },
  { label: "Announced", conditions: [{ field: "state", op: "eq", value: "announced" }] },
  { label: "Done", conditions: [{ field: "state", op: "eq", value: "done" }] },
];

const tone: Record<string, string> = {
  draft: "neutral",
  announced: "info",
  done: "ok",
  cancelled: "neutral",
};

export default function EventsList() {
  const nav = useNavigate();
  const [events, setEvents] = useState<VenueEvent[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const f = filters[active];
    list<VenueEvent>("events_event", {
      filter: f.conditions.length ? f.conditions : undefined,
      order: [{ field: "starts_at", dir: "desc" }],
    }).then(setEvents);
  }, [active]);

  return (
    <div>
      <PageHeader
        title="Events"
        right={
          <ActionButton onClick={() => nav("/events/new")}>+ New</ActionButton>
        }
      />

      <FilterTabs filters={filters} active={active} onChange={setActive} />

      {events.length === 0 ? (
        <Empty message="No events match this filter." />
      ) : (
        <div className="flex flex-col gap-2">
          {events.map((e) => (
            <div
              key={e.id}
              onClick={() => nav(`/events/${e.id}`)}
              className="card card-side bg-base-100 border border-base-200 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="card-body p-4 flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{e.name}</p>
                  <p className="text-xs text-base-content/60 mt-0.5">
                    {formatDatetime(e.starts_at)} – {formatDatetime(e.ends_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-base-content/60">
                    👥 {e.arrived_people}/{e.expected_people}
                  </span>
                  <StatusBadge label={e.state} tone={tone[e.state]} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
