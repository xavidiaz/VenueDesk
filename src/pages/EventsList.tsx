import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { list } from "../api/client.ts";
import type { FilterCondition } from "../api/client.ts";
import type { VenueEvent } from "../api/types.ts";
import { Empty, Fab, FilterTabs, StatusBadge } from "../components/ui.tsx";
import { useRefreshOnFocus } from "../hooks/useRefreshOnFocus.ts";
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
  const [refreshKey, setRefreshKey] = useState(0);

  const { markFetchComplete } = useRefreshOnFocus({
    onRefresh: () => setRefreshKey((k) => k + 1),
  });

  useEffect(() => {
    const f = filters[active];
    list<VenueEvent>("events_event", {
      filter: f.conditions.length ? f.conditions : undefined,
      order: [{ field: "starts_at", dir: "desc" }],
    })
      .then(setEvents)
      .finally(markFetchComplete);
  }, [active, refreshKey]);

  return (
    <div>
      <Fab label="+ New" onClick={() => nav("/events/new")} />

      <FilterTabs filters={filters} active={active} onChange={setActive} />

      {events.length === 0 ? (
        <Empty message="No events match this filter." />
      ) : (
        <div className="flex flex-col gap-2">
          {events.map((e) => (
            <div
              key={e.id}
              onClick={() => nav(`/events/${e.id}`)}
              className="card card-side bg-base-100 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer"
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
