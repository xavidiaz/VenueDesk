import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { list } from "../api/client";
import type { FilterCondition } from "../api/client";
import type { Booking, Stage } from "../api/types";
import BookingDetailPanel from "../components/BookingDetailPanel";
import BookingForm from "../components/BookingForm";
import { SidePanel } from "../components/SidePanel";
import {
  Empty,
  Fab,
  FilterTabs,
  StatusBadge,
} from "../components/ui";
import { BOOKING_STATE_TONES } from "../utils/booking";
import { formatDate, minutesToTime, today } from "../utils/time";

// Same 5 filter tabs as BookingsList (FR-003 / BP-005)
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
  {
    label: "Requested",
    conditions: [{ field: "state", op: "eq", value: "requested" }],
  },
  {
    label: "Confirmed",
    conditions: [{ field: "state", op: "eq", value: "confirmed" }],
  },
];

type PanelMode = "closed" | "detail" | "edit" | "create";

export default function BookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ── Stages (fetched once, all stages including inactive) ──
  const [stages, setStages] = useState<Stage[]>([]);
  const [stageMap, setStageMap] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    list<Stage>("venue_bookings_stage").then((rows) => {
      setStages(rows);
      const m = new Map<string, string>();
      for (const s of rows) m.set(s.id, s.name);
      setStageMap(m);
    });
  }, []);

  // ── Filters ──
  const [activeTab, setActiveTab] = useState(2); // BP-005: default "Coming up"
  const [stageFilter, setStageFilter] = useState("");

  // ── Booking list ──
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const conditions: FilterCondition[] = [
      ...filters[activeTab].conditions,
    ];
    if (stageFilter) {
      conditions.push({ field: "stage_id", op: "eq", value: stageFilter });
    }
    list<Booking>("venue_bookings_booking", {
      filter: conditions.length ? conditions : undefined,
      order: [
        { field: "day", dir: "asc" },
        { field: "start_minute", dir: "asc" },
      ],
    }).then(setBookings);
  }, [activeTab, stageFilter, refreshKey]);

  // ── Panel state machine ──
  const [panelMode, setPanelMode] = useState<PanelMode>("closed");
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );

  // D-008 / FR-033: ?panel=new on mount opens create form
  useEffect(() => {
    if (searchParams.get("panel") === "new") {
      setPanelMode("create");
      setSearchParams({}, { replace: true });
    }
  }, []); // mount only

  const selectedBooking =
    selectedBookingId
      ? bookings.find((b) => b.id === selectedBookingId) ?? null
      : null;

  const activeStages = stages.filter((s) => s.active);

  function openDetail(bookingId: string) {
    setSelectedBookingId(bookingId);
    setPanelMode("detail");
  }

  function closePanel() {
    setPanelMode("closed");
    setSelectedBookingId(null);
  }

  function handleSaved(b: Booking) {
    setRefreshKey((k) => k + 1);
    setSelectedBookingId(b.id);
    setPanelMode("detail");
  }

  function handleStateChanged() {
    setRefreshKey((k) => k + 1);
  }

  function handleEdit() {
    setPanelMode("edit");
  }

  return (
    <div>
      <Fab
        label="+ New"
        onClick={() => {
          setSelectedBookingId(null);
          setPanelMode("create");
        }}
      />

      {/* Stage filter dropdown (D-005 / FR-004) */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <select
          className="select select-bordered select-sm"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          aria-label="Stage filter"
        >
          <option value="">All stages</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <FilterTabs filters={filters} active={activeTab} onChange={setActiveTab} />

      {bookings.length === 0 ? (
        <Empty message="No bookings match this filter." />
      ) : (
        <div className="flex flex-col gap-2">
          {bookings.map((b) => (
            <div
              key={b.id}
              onClick={() => openDetail(b.id)}
              className="card card-side bg-base-100 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer"
              data-testid={`booking-card-${b.id}`}
            >
              <div className="card-body p-4 flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{b.performer_name}</p>
                  <p className="text-xs text-base-content/60 mt-0.5">
                    {stageMap.get(b.stage_id) ?? "—"} · {formatDate(b.day)} ·{" "}
                    {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                  </p>
                </div>
                <StatusBadge
                  label={b.state}
                  tone={BOOKING_STATE_TONES[b.state]}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <SidePanel open={panelMode !== "closed"} onClose={closePanel}>
        {panelMode === "detail" && selectedBooking && (
          <BookingDetailPanel
            booking={selectedBooking}
            stageName={stageMap.get(selectedBooking.stage_id) ?? "—"}
            onStateChanged={handleStateChanged}
            onEdit={handleEdit}
          />
        )}
        {panelMode === "edit" && selectedBooking && (
          <BookingForm
            stages={activeStages}
            booking={selectedBooking}
            onSaved={handleSaved}
            onCancel={() => setPanelMode("detail")}
          />
        )}
        {panelMode === "create" && (
          <BookingForm
            stages={activeStages}
            onSaved={handleSaved}
            onCancel={closePanel}
          />
        )}
      </SidePanel>
    </div>
  );
}
