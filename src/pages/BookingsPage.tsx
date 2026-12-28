import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams } from "react-router";
import { list, search, runAction } from "../api/client";
import type { FilterCondition } from "../api/client";
import type { Booking, Stage } from "../api/types";
import { rangesOverlap } from "../hooks/useOverlapCheck";
import BookingDetailPanel from "../components/BookingDetailPanel";
import BookingForm from "../components/BookingForm";
import { SidePanel } from "../components/SidePanel";
import {
  Empty,
  ErrorRetry,
  Fab,
  FilterTabs,
  SkeletonList,
  StatusBadge,
} from "../components/ui";
import { BOOKING_STATE_TONES } from "../utils/booking";
import { formatDate, minutesToTime, today } from "../utils/time";

// Filter tab definitions (FR-003)
const baseFilters: { label: string; conditions: FilterCondition[] }[] = [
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
  const [activeTab, setActiveTab] = useState(1); // VB-5 AC-1: default "Today"
  const [stageFilter, setStageFilter] = useState("");
  const [searchText, setSearchText] = useState(""); // VB-9 AC-1
  const [dateFrom, setDateFrom] = useState(""); // VB-9 AC-3
  const [dateTo, setDateTo] = useState(""); // VB-9 AC-3
  const [showDateFilter, setShowDateFilter] = useState(false);

  // ── Booking list (paginated via search) ──
  const PAGE_SIZE = 20;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  // Build filter conditions from current state
  const buildConditions = useCallback((): FilterCondition[] => {
    const conditions: FilterCondition[] = [
      ...baseFilters[activeTab].conditions,
    ];
    if (stageFilter) {
      conditions.push({ field: "stage_id", op: "eq", value: stageFilter });
    }
    if (searchText) {
      conditions.push({ field: "performer_name", op: "contains", value: searchText });
    }
    if (dateFrom) {
      conditions.push({ field: "day", op: "gte", value: dateFrom });
    }
    if (dateTo) {
      conditions.push({ field: "day", op: "lte", value: dateTo });
    }
    return conditions;
  }, [activeTab, stageFilter, searchText, dateFrom, dateTo]);

  // Initial fetch (reset on filter change)
  useEffect(() => {
    setLoading(true);
    setError("");
    setBookings([]);
    setCursor(null);
    const conditions = buildConditions();
    search<Booking>("venue_bookings_booking", {
      filter: conditions.length ? conditions : undefined,
      order: [
        { field: "day", dir: "asc" },
        { field: "start_minute", dir: "asc" },
      ],
      limit: PAGE_SIZE,
    })
      .then((result) => {
        setBookings(result.rows);
        setCursor(result.next);
        setTotal(result.total);
      })
      .catch(() => setError("Failed to load bookings."))
      .finally(() => setLoading(false));
  }, [activeTab, stageFilter, searchText, dateFrom, dateTo, refreshKey, buildConditions]);

  // Load more (infinite scroll)
  function loadMore() {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    const conditions = buildConditions();
    search<Booking>("venue_bookings_booking", {
      filter: conditions.length ? conditions : undefined,
      order: [
        { field: "day", dir: "asc" },
        { field: "start_minute", dir: "asc" },
      ],
      limit: PAGE_SIZE,
      after: cursor,
    })
      .then((result) => {
        setBookings((prev) => [...prev, ...result.rows]);
        setCursor(result.next);
      })
      .catch(() => setError("Failed to load more bookings."))
      .finally(() => setLoadingMore(false));
  }

  // IntersectionObserver sentinel for infinite scroll
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!sentinelRef.current || !cursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "200px" },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [cursor, loadingMore]);

  // VB-5 AC-4: count badge on Requested tab
  const requestedCount = bookings.filter((b) => b.state === "requested").length;
  const filters = baseFilters.map((f) =>
    f.label === "Requested" && requestedCount > 0
      ? { ...f, badge: requestedCount }
      : f,
  );

  // VB-5 AC-2: group by stage when Today tab is active
  const isTodayTab = activeTab === 1;
  const groupedByStage: { stageName: string; bookings: Booking[] }[] = [];
  if (isTodayTab && bookings.length > 0) {
    const groups = new Map<string, Booking[]>();
    for (const b of bookings) {
      const key = b.stage_id;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(b);
    }
    for (const [stageId, stageBookings] of groups) {
      groupedByStage.push({
        stageName: stageMap.get(stageId) ?? "Unknown",
        bookings: stageBookings,
      });
    }
  }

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

  // VB-6 AC-4: find bookings that overlap with the selected one
  const overlappingBookings = selectedBooking
    ? bookings.filter(
      (b) =>
        b.id !== selectedBooking.id &&
        b.stage_id === selectedBooking.stage_id &&
        b.day === selectedBooking.day &&
        b.state !== "cancelled" &&
        rangesOverlap(selectedBooking.start_minute, selectedBooking.end_minute, b.start_minute, b.end_minute),
    )
    : [];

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

  // VB-7: inline mark-played from Today view
  async function handleInlineMarkPlayed(e: React.MouseEvent, bookingId: string) {
    e.stopPropagation(); // don't open detail panel
    if (!window.confirm("Mark this booking as played?")) return;
    try {
      await runAction("venue_bookings_booking", "mark_played", bookingId);
      setRefreshKey((k) => k + 1);
    } catch {
      // error handled by server; list will refresh
    }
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

      {/* Search + stage + date toggle — one row */}
      <div className="mb-2 flex items-center gap-2">
        <input
          type="text"
          className="input input-bordered input-sm rounded-full flex-[2]"
          placeholder="Search performer..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          className="select select-bordered select-sm rounded-full flex-1 min-w-0"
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
        <button
          className={`btn btn-sm btn-circle shrink-0 ${showDateFilter || dateFrom || dateTo ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setShowDateFilter((v) => !v)}
          aria-label="Toggle date filter"
        >
          📅
        </button>
      </div>

      {/* Filter chips */}
      <div className="mb-2 flex items-center gap-2 overflow-x-auto pb-1">
        <FilterTabs filters={filters} active={activeTab} onChange={setActiveTab} />
      </div>

      {/* Date range — collapsible */}
      {showDateFilter && (
        <div className="mb-2 flex items-center gap-2">
          <input
            type="date"
            className="input input-bordered input-xs rounded-full flex-1"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
          />
          <span className="text-xs text-base-content/50">–</span>
          <input
            type="date"
            className="input input-bordered input-xs rounded-full flex-1"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
          />
        </div>
      )}

      {/* Content area: loading → error → empty → list */}
      {loading ? (
        <SkeletonList />
      ) : error ? (
        <ErrorRetry message={error} onRetry={() => setRefreshKey((k) => k + 1)} />
      ) : bookings.length === 0 ? (
        <Empty
          message={
            activeTab === 1
              ? "No bookings today."
              : activeTab === 3
                ? "No pending requests."
                : activeTab === 4
                  ? "No confirmed bookings."
                  : "No bookings match this filter."
          }
        />
      ) : isTodayTab && groupedByStage.length > 0 ? (
        <div className="flex flex-col gap-4">
          {groupedByStage.map((group) => (
            <div key={group.stageName}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-base-content/50 mb-2">
                {group.stageName}
              </h3>
              <div className="flex flex-col gap-2">
                {group.bookings.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => openDetail(b.id)}
                    className="card card-side bg-base-100 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer"
                    data-testid={`booking-card-${b.id}`}
                  >
                    <div className="card-body p-4 flex-row items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{b.performer_name}</p>
                        <p className="text-xs text-base-content/60 mt-0.5">
                          {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {b.state === "confirmed" && (
                          <button
                            data-testid={`mark-played-${b.id}`}
                            onClick={(e) => handleInlineMarkPlayed(e, b.id)}
                            className="btn btn-xs btn-success rounded-full"
                          >
                            ✓ Played
                          </button>
                        )}
                        <StatusBadge label={b.state} tone={BOOKING_STATE_TONES[b.state]} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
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
                <div className="min-w-0">
                  <p className="font-semibold truncate">{b.performer_name}</p>
                  <p className="text-xs text-base-content/60 mt-0.5">
                    {stageMap.get(b.stage_id) ?? "—"} · {formatDate(b.day)} ·{" "}
                    {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                  </p>
                </div>
                <StatusBadge label={b.state} tone={BOOKING_STATE_TONES[b.state]} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Infinite scroll sentinel + end-of-list */}
      {!loading && bookings.length > 0 && (
        cursor ? (
          <div ref={sentinelRef} className="py-4" data-testid="scroll-sentinel">
            {loadingMore && <SkeletonList count={2} />}
          </div>
        ) : bookings.length >= PAGE_SIZE ? (
          <p className="text-center text-xs text-base-content/40 py-4" data-testid="end-of-list">
            All {total} bookings loaded
          </p>
        ) : null
      )}

      <SidePanel open={panelMode !== "closed"} onClose={closePanel}>
        {panelMode === "detail" && selectedBooking && (
          <BookingDetailPanel
            booking={selectedBooking}
            stageName={stageMap.get(selectedBooking.stage_id) ?? "—"}
            onStateChanged={handleStateChanged}
            onEdit={handleEdit}
            overlappingBookings={overlappingBookings}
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
