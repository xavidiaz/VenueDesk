import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams } from "react-router";
import { list, search, runAction } from "../api/client";
import type { FilterCondition } from "../api/client";
import type { Booking, Stage } from "../api/types";
import { rangesOverlap } from "../hooks/useOverlapCheck";
import { usePendingAction } from "../hooks/usePendingAction";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { useRefreshOnFocus } from "../hooks/useRefreshOnFocus";
import BookingDetailPanel from "../components/BookingDetailPanel";
import BookingForm from "../components/BookingForm";
import { SidePanel } from "../components/SidePanel";
import SwipeableCard from "../components/SwipeableCard";
import { UndoSnackbar } from "../components/UndoSnackbar";
import {
  Empty,
  ErrorRetry,
  Fab,
  FilterTabs,
  LinearProgress,
  SkeletonList,
  StatusBadge,
} from "../components/ui";
import { BOOKING_STATE_TONES, BOOKING_STATE_LABELS, getDisplayState } from "../utils/booking";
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

function delay(ms: number): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, ms);
  return promise;
}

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

  // ── Booking list (paginated via search) ──
  const PAGE_SIZE = 20;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const isFocusRefetchRef = useRef(false);

  // UX-11: auto-refresh on focus (D-UX11-002: no undo commit)
  const { markFetchComplete } = useRefreshOnFocus({
    onRefresh: () => {
      isFocusRefetchRef.current = true;
      setRefreshKey((k) => k + 1);
    },
  });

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
    return conditions;
  }, [activeTab, stageFilter, searchText]);

  // Initial fetch (reset on filter change)
  useEffect(() => {
    const isFocusRefetch = isFocusRefetchRef.current;
    isFocusRefetchRef.current = false;

    // AC-003: keep existing items visible during focus-refetch
    if (!isFocusRefetch) {
      setLoading(true);
      setBookings([]);
    }
    setError("");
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
      .finally(() => {
        setLoading(false);
        markFetchComplete();
      });
  }, [activeTab, stageFilter, searchText, refreshKey, buildConditions]);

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

  // VB-15: undo snackbar wiring
  const { pending, error: pendingError, startAction, undo, commitNow } = usePendingAction({
    onCommitted: ({ bookingId, action }) => {
      setRefreshKey((k) => k + 1);
      if (action === "confirm") {
        setConfirmedId(bookingId);
        setTimeout(() => setConfirmedId(null), 600);
      }
    },
  });

  // VB-15 EC-003: commit on navigate-away (unmount)
  useEffect(() => {
    return () => { commitNow(); };
  }, [commitNow]);

  // VB-12: swipe action helper — returns right/left handlers based on booking state
  function swipeHandlers(b: Booking) {
    const ds = getDisplayState(b);

    type ActionDef = { action: string; label: string } | undefined;

    const rightDef: ActionDef =
      ds === "requested" ? { action: "confirm", label: "Confirm" }
        : ds === "auto_played" ? { action: "no_show", label: "No-show" }
          : ds === "no_show" ? { action: "undo_no_show", label: "Undo" }
            : ds === "played" ? { action: "undo_played", label: "Undo" }
              : ds === "cancelled" ? { action: "undo_cancel", label: "Undo" }
                : undefined;

    const leftDef: ActionDef =
      ds === "requested" ? { action: "cancel_requested", label: "Cancel" }
        : ds === "confirmed" ? { action: "cancel_confirmed", label: "Cancel" }
          : undefined;

    const makeHandler = (def: ActionDef) =>
      def
        ? async () => {
          startAction(b.id, def.action, def.label, b.performer_name, () =>
            runAction("venue_bookings_booking", def.action, b.id),
          );
        }
        : undefined;

    return {
      onSwipeRight: makeHandler(rightDef),
      onSwipeLeft: makeHandler(leftDef),
      rightLabel: rightDef?.label,
      leftLabel: leftDef?.label,
    };
  }

  // VB-13: pull to refresh
  const contentRef = useRef<HTMLDivElement>(null);
  const pullToRefresh = usePullToRefresh(
    {
      onRefresh: async () => {
        await commitNow(); // D-004: commit pending before refresh
        setRefreshKey((k) => k + 1);
        await delay(500);
      },
    },
    contentRef,
  );

  return (
    <div>
      {/* Sticky top bar with search + filters */}
      <header className="sticky top-0 z-20 bg-base-100 shadow-sm px-4 pt-3 pb-2">
        {/* Search + stage — one row */}
        <div className="mb-2 flex items-center gap-2">
          <div className="relative flex-[2]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-base-content/50">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            </span>
            <input
              type="text"
              className="input input-bordered input-sm rounded-full w-full pl-10"
              placeholder="Search performer..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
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
        </div>

        {/* Filter chips */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <FilterTabs filters={filters} active={activeTab} onChange={setActiveTab} />
        </div>
      </header>

      {/* Content area with pull-to-refresh */}
      <div
        ref={contentRef}
        className="px-4 pt-3 pb-20 overflow-y-auto"
        onTouchStart={pullToRefresh.onTouchStart}
        onTouchMove={pullToRefresh.onTouchMove}
        onTouchEnd={pullToRefresh.onTouchEnd}
      >
        {/* Pull-to-refresh indicator */}
        <div
          className="pull-indicator"
          style={{ height: pullToRefresh.pullDistance > 0 || pullToRefresh.refreshing ? `${Math.max(pullToRefresh.pullDistance, pullToRefresh.refreshing ? 40 : 0)}px` : "0" }}
        >
          <svg
            className={`w-6 h-6 text-primary ${pullToRefresh.refreshing ? "pull-spinner" : ""}`}
            style={{ transform: pullToRefresh.refreshing ? undefined : `rotate(${pullToRefresh.pullDistance * 4}deg)` }}
            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <Fab
          label="New booking"
          onClick={() => {
            setSelectedBookingId(null);
            setPanelMode("create");
          }}
        />

        {/* Content area: loading → error → empty → list */}
        {loading ? (
          <>
            <LinearProgress />
            <SkeletonList />
          </>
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
              <div key={group.stageName} className="surface-container rounded-2xl p-3">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
                  {group.stageName}
                </h3>
                <div className="flex flex-col gap-2">
                  {group.bookings.map((b) => {
                    const sw = swipeHandlers(b);
                    return (
                      <SwipeableCard
                        key={b.id}
                        data-testid={`booking-card-${b.id}`}
                        onClick={() => openDetail(b.id)}
                        onSwipeRight={sw.onSwipeRight}
                        onSwipeLeft={sw.onSwipeLeft}
                        rightLabel={sw.rightLabel}
                        leftLabel={sw.leftLabel}
                        isPending={pending?.bookingId === b.id}
                        fireAndForget
                        animationClass={confirmedId === b.id ? "animate-confirm-glow" : undefined}
                        className="card card-side bg-base-100 rounded-3xl shadow-sm cursor-pointer animate-card-enter"
                      >
                        <div className="card-body p-4 flex-row items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-base font-semibold truncate">{b.performer_name}</p>
                            <p className="text-xs text-base-content/60 mt-0.5 tabular-nums">
                              {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                            </p>
                          </div>
                          <StatusBadge label={BOOKING_STATE_LABELS[getDisplayState(b)]} tone={BOOKING_STATE_TONES[getDisplayState(b)]} animate={confirmedId === b.id ? "animate-badge-spring-morph" : undefined} />
                        </div>
                      </SwipeableCard>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {bookings.map((b) => {
              const sw = swipeHandlers(b);
              return (
                <SwipeableCard
                  key={b.id}
                  data-testid={`booking-card-${b.id}`}
                  onClick={() => openDetail(b.id)}
                  onSwipeRight={sw.onSwipeRight}
                  onSwipeLeft={sw.onSwipeLeft}
                  rightLabel={sw.rightLabel}
                  leftLabel={sw.leftLabel}
                  isPending={pending?.bookingId === b.id}
                  fireAndForget
                  animationClass={confirmedId === b.id ? "animate-confirm-glow" : undefined}
                  className="card card-side bg-base-100 rounded-3xl shadow-sm cursor-pointer animate-card-enter"
                >
                  <div className="card-body p-4 flex-row items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-base font-semibold truncate">{b.performer_name}</p>
                      <p className="text-xs text-base-content/60 mt-0.5 tabular-nums">
                        {stageMap.get(b.stage_id) ?? "—"} · {formatDate(b.day)} ·{" "}
                        {minutesToTime(b.start_minute)}–{minutesToTime(b.end_minute)}
                      </p>
                    </div>
                    <StatusBadge label={BOOKING_STATE_LABELS[getDisplayState(b)]} tone={BOOKING_STATE_TONES[getDisplayState(b)]} animate={confirmedId === b.id ? "animate-badge-spring-morph" : undefined} />
                  </div>
                </SwipeableCard>
              );
            })}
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
        {pending && !pendingError && (
          <UndoSnackbar
            message={`${pending.label} ${pending.performerName}`}
            onUndo={undo}
          />
        )}
        {pendingError && (
          <UndoSnackbar
            message=""
            onUndo={undo}
            error={pendingError}
          />
        )}
      </div>
    </div>
  );
}
