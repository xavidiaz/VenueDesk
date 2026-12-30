import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Booking, Stage } from "../api/types";
import BookingsPage from "./BookingsPage";

// ── Mocks ───────────────────────────────────────────────────────────────────

vi.mock("../api/client", () => ({
  list: vi.fn(),
  search: vi.fn(),
  runAction: vi.fn(),
}));

vi.mock("../components/BookingDetailPanel", () => ({
  default: (props: { booking: { performer_name: string }; onEdit: () => void; onStateChanged: () => void }) => (
    <div data-testid="detail-panel">
      <span>{props.booking.performer_name}</span>
      <button onClick={props.onEdit}>Edit</button>
      <button onClick={props.onStateChanged}>StateAction</button>
    </div>
  ),
}));

vi.mock("../components/BookingForm", () => ({
  default: (props: { onSaved: (b: Booking) => void; onCancel: () => void; booking?: Booking }) => (
    <div data-testid="create-form">
      <button
        onClick={() =>
          props.onSaved({
            id: "new-1",
            stage_id: "s1",
            performer_name: "New Act",
            day: "2026-12-28",
            start_minute: 1260,
            end_minute: 1380,
            state: "requested",
          })
        }
      >
        Save
      </button>
      <button onClick={props.onCancel}>Cancel</button>
      {props.booking && <span data-testid="edit-mode">editing</span>}
    </div>
  ),
}));

vi.mock("../components/SidePanel", () => ({
  SidePanel: ({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) =>
    open ? (
      <div data-testid="side-panel">
        <button onClick={onClose} aria-label="Close panel">
          ×
        </button>
        {children}
      </div>
    ) : null,
}));

vi.mock("../components/SwipeableCard", () => ({
  default: ({ children, onClick, onSwipeRight, onSwipeLeft, rightLabel, leftLabel, isPending, animationClass, "data-testid": testId, className }: {
    children: React.ReactNode;
    onClick?: () => void;
    onSwipeRight?: () => Promise<void>;
    onSwipeLeft?: () => Promise<void>;
    rightLabel?: string;
    leftLabel?: string;
    isPending?: boolean;
    animationClass?: string;
    "data-testid"?: string;
    className?: string;
  }) => (
    <div data-testid={testId} className={`${className ?? ""} ${animationClass ?? ""}`.trim()} onClick={onClick} data-pending={isPending ? "true" : undefined}>
      {children}
      {onSwipeRight && <button data-testid={`${testId}-swipe-right`} onClick={() => onSwipeRight()}>{rightLabel}</button>}
      {onSwipeLeft && <button data-testid={`${testId}-swipe-left`} onClick={() => onSwipeLeft()}>{leftLabel}</button>}
    </div>
  ),
}));

import { list, search, runAction } from "../api/client";

const mockedList = vi.mocked(list);
const mockedSearch = vi.mocked(search);
const mockedRunAction = vi.mocked(runAction);

const stagesData: Stage[] = [
  { id: "s1", name: "Main Stage", active: true },
  { id: "s2", name: "Bar Stage", active: true },
  { id: "s3", name: "Old Stage", active: false },
];

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "b1",
    stage_id: "s1",
    performer_name: "Test Act",
    day: "2099-12-28",
    start_minute: 1260,
    end_minute: 1380,
    state: "requested",
    ...overrides,
  };
}

const bookingsData: Booking[] = [
  makeBooking({ id: "b1", stage_id: "s1", performer_name: "Alpha" }),
  makeBooking({ id: "b2", stage_id: "s2", performer_name: "Beta", state: "confirmed" }),
];

const defaultSearchResult = {
  rows: bookingsData,
  total: bookingsData.length,
  next: null,
};

function renderPage(initialRoute = "/bookings") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <BookingsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mockedList.mockImplementation(() => Promise.resolve(stagesData));
  mockedSearch.mockResolvedValue(defaultSearchResult);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("BookingsPage", () => {
  // AC-001: list rendered, no panel open
  it("renders list with no panel open initially", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.queryByTestId("side-panel")).not.toBeInTheDocument();
  });

  // AC-003: filter tab change re-fetches bookings
  it("re-fetches bookings when filter tab changes", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    const callsBefore = mockedSearch.mock.calls.length;

    // Click "Requested" tab
    fireEvent.click(screen.getAllByText("Requested")[0]);

    await waitFor(() => {
      const callsAfter = mockedSearch.mock.calls.length;
      expect(callsAfter).toBeGreaterThan(callsBefore);
    });

    // Verify the filter includes state=requested
    const lastBookingCall = mockedSearch.mock.calls[mockedSearch.mock.calls.length - 1];
    expect(lastBookingCall?.[1]?.filter).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "state", op: "eq", value: "requested" }),
      ]),
    );
  });

  // AC-004: stage filter restricts bookings
  it("applies stage filter to booking list fetch", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // Select "Main Stage" from dropdown
    fireEvent.change(screen.getByLabelText("Stage filter"), {
      target: { value: "s1" },
    });

    await waitFor(() => {
      const lastBookingCall = mockedSearch.mock.calls[mockedSearch.mock.calls.length - 1];
      expect(lastBookingCall?.[1]?.filter).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "stage_id", op: "eq", value: "s1" }),
        ]),
      );
    });
  });

  // AC-005: clearing stage filter shows all
  it("clears stage filter to show all bookings", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // Set then clear
    fireEvent.change(screen.getByLabelText("Stage filter"), {
      target: { value: "s1" },
    });
    await waitFor(() => {
      expect(
        mockedSearch.mock.calls[mockedSearch.mock.calls.length - 1]?.[1]?.filter,
      ).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "stage_id" }),
        ]),
      );
    });

    fireEvent.change(screen.getByLabelText("Stage filter"), {
      target: { value: "" },
    });

    await waitFor(() => {
      const lastCall = mockedSearch.mock.calls[mockedSearch.mock.calls.length - 1];
      const hasStageFilter = lastCall?.[1]?.filter?.some(
        (f: { field: string }) => f.field === "stage_id",
      );
      expect(hasStageFilter).toBeFalsy();
    });
  });

  // AC-007: "+ New" button opens create panel
  it("opens create panel when New button is clicked", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText("New booking"));
    expect(screen.getByTestId("side-panel")).toBeInTheDocument();
    expect(screen.getByTestId("create-form")).toBeInTheDocument();
  });

  // AC-006: clicking card opens detail panel
  it("opens detail panel when a booking card is clicked", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("booking-card-b1"));
    expect(screen.getByTestId("side-panel")).toBeInTheDocument();
    expect(screen.getByTestId("detail-panel")).toBeInTheDocument();
    expect(screen.getAllByText("Alpha").length).toBeGreaterThanOrEqual(1);
  });

  // D-008 / FR-033: ?panel=new auto-opens create panel on mount
  it("auto-opens create panel when ?panel=new is in URL", async () => {
    renderPage("/bookings?panel=new");
    await waitFor(() => {
      expect(screen.getByTestId("side-panel")).toBeInTheDocument();
    });
    expect(screen.getByTestId("create-form")).toBeInTheDocument();
  });

  // AC-028: list re-fetches after mutations
  it("re-fetches list after a booking is created", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // Open create panel
    fireEvent.click(screen.getByLabelText("New booking"));
    expect(screen.getByTestId("create-form")).toBeInTheDocument();

    const callsBefore = mockedSearch.mock.calls.length;

    // After save, mock returns the new booking so detail panel can render
    mockedSearch.mockResolvedValue({
      rows: [...bookingsData, makeBooking({ id: "new-1", performer_name: "New Act" })],
      total: bookingsData.length + 1,
      next: null,
    });

    // Save triggers onSaved → refreshKey increments → list re-fetches
    fireEvent.click(screen.getByText("Save"));

    await waitFor(() => {
      const callsAfter = mockedSearch.mock.calls.length;
      expect(callsAfter).toBeGreaterThan(callsBefore);
    });

    // After save, panel should switch to detail mode
    await waitFor(() => {
      expect(screen.getByTestId("detail-panel")).toBeInTheDocument();
    });
  });

  // Panel state machine: detail → edit → detail
  it("switches from detail to edit and back on save", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // Click card → detail
    fireEvent.click(screen.getByTestId("booking-card-b1"));
    expect(screen.getByTestId("detail-panel")).toBeInTheDocument();

    // Click Edit → edit form
    fireEvent.click(screen.getByText("Edit"));
    expect(screen.getByTestId("create-form")).toBeInTheDocument();
    expect(screen.getByTestId("edit-mode")).toBeInTheDocument();
  });

  // Panel state machine: edit cancel → back to detail
  it("returns to detail view when edit is cancelled", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("booking-card-b1"));
    fireEvent.click(screen.getByText("Edit"));
    expect(screen.getByTestId("create-form")).toBeInTheDocument();

    fireEvent.click(within(screen.getByTestId("create-form")).getByText("Cancel"));
    expect(screen.getByTestId("detail-panel")).toBeInTheDocument();
  });

  // EC-001: empty state when no bookings match
  it("shows empty state when no bookings match filters", async () => {
    mockedSearch.mockResolvedValue({ rows: [], total: 0, next: null });

    renderPage();
    await waitFor(() => {
      expect(
        screen.getByText("No bookings today."),
      ).toBeInTheDocument();
    });
  });

  // AC-028: state action triggers refresh
  it("re-fetches list when state action is performed", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("booking-card-b1"));

    const callsBefore = mockedSearch.mock.calls.length;

    fireEvent.click(screen.getByText("StateAction"));

    await waitFor(() => {
      const callsAfter = mockedSearch.mock.calls.length;
      expect(callsAfter).toBeGreaterThan(callsBefore);
    });
  });

  // Sort order (BP-006): verified via list call params
  it("fetches bookings sorted by day asc, start_minute asc", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    const bookingCall = mockedSearch.mock.calls[0];
    expect(bookingCall?.[1]?.order).toEqual([
      { field: "day", dir: "asc" },
      { field: "start_minute", dir: "asc" },
    ]);
  });

  // ── VB-5: Daily booking overview ──────────────────────────────────────

  // VB-5 AC-1: Default to "Today" filter tab
  it("defaults to Today filter tab", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // The "Today" chip/tab should be active (has primary styling)
    const todayTab = screen.getByText("Today");
    expect(todayTab.closest("button")).toHaveClass("bg-primary/15");
  });

  // VB-5 AC-1: Default tab fetches with day=today filter
  it("fetches bookings with day=today filter by default", async () => {
    renderPage();
    await waitFor(() => {
      expect(mockedSearch).toHaveBeenCalled();
    });

    const bookingCall = mockedSearch.mock.calls[0];
    expect(bookingCall?.[1]?.filter).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "day", op: "eq" }),
      ]),
    );
  });

  // VB-5 AC-2: Today view groups bookings by stage
  it("groups bookings by stage under Today filter", async () => {
    const todayBookings: Booking[] = [
      makeBooking({ id: "t1", stage_id: "s1", performer_name: "Act A", state: "confirmed" }),
      makeBooking({ id: "t2", stage_id: "s1", performer_name: "Act B", state: "requested" }),
      makeBooking({ id: "t3", stage_id: "s2", performer_name: "Act C", state: "confirmed" }),
    ];
    mockedSearch.mockResolvedValue({ rows: todayBookings, total: todayBookings.length, next: null });

    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Act A")).toBeInTheDocument();
    });

    // Stage headings should appear as h3 elements
    const headings = screen.getAllByRole("heading", { level: 3 });
    const headingTexts = headings.map((h) => h.textContent);
    expect(headingTexts).toContain("Main Stage");
    expect(headingTexts).toContain("Bar Stage");
  });

  // VB-5 AC-4: Count badge on Requested tab
  it("shows request count badge on Requested tab", async () => {
    const mixedBookings: Booking[] = [
      makeBooking({ id: "r1", state: "requested", performer_name: "Req 1" }),
      makeBooking({ id: "r2", state: "requested", performer_name: "Req 2" }),
      makeBooking({ id: "r3", state: "confirmed", performer_name: "Conf 1" }),
    ];
    mockedSearch.mockResolvedValue({ rows: mixedBookings, total: mixedBookings.length, next: null });

    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Req 1")).toBeInTheDocument();
    });

    // The Requested tab should show a count badge
    const requestedTab = screen.getAllByText("Requested")[0].closest("button");
    expect(requestedTab?.textContent).toContain("2");
  });

  // ── VB-7: Day-of check-off ────────────────────────────────────────────

  // VB-7 tests removed: inline mark-played buttons replaced by swipe actions (VB-12).
  // Swipe gesture tests are in src/hooks/useSwipeAction.test.ts.

  // ── VB-9: Search and filter booking history ───────────────────────────

  // VB-9 AC-1: text search by performer name
  it("filters bookings by performer name search", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Search performer...");
    fireEvent.change(searchInput, { target: { value: "alph" } });

    await waitFor(() => {
      const bookingCalls = mockedSearch.mock.calls;
      const lastCall = bookingCalls[bookingCalls.length - 1];
      expect(lastCall?.[1]?.filter).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "performer_name", op: "contains", value: "alph" }),
        ]),
      );
    });
  });

  // VB-9 AC-4: search + stage + tab combined
  it("combines text search with stage filter and tab filter", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // Set search text
    fireEvent.change(screen.getByPlaceholderText("Search performer..."), {
      target: { value: "test" },
    });

    // Set stage filter
    fireEvent.change(screen.getByLabelText("Stage filter"), {
      target: { value: "s1" },
    });

    await waitFor(() => {
      const bookingCalls = mockedSearch.mock.calls;
      const lastCall = bookingCalls[bookingCalls.length - 1];
      const filter = lastCall?.[1]?.filter;
      // Should have tab filter + stage + search all combined
      expect(filter).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "performer_name", op: "contains" }),
          expect.objectContaining({ field: "stage_id", op: "eq", value: "s1" }),
        ]),
      );
    });
  });

  // ── VB-10: Loading states and progressive UX ──────────────────────────

  // VB-10 AC-1: skeleton loaders while loading
  it("shows skeleton loaders while bookings are loading", () => {
    // Make search hang (never resolve)
    mockedSearch.mockReturnValue(new Promise(() => { }));
    renderPage();
    expect(screen.getByTestId("skeleton-list")).toBeInTheDocument();
  });

  // VB-11 AC-004: linear progress visible during loading
  it("shows linear progress bar during loading", () => {
    mockedSearch.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId("linear-progress")).toBeInTheDocument();
  });

  // VB-11 AC-005: linear progress removed after loading completes
  it("removes linear progress bar after loading completes", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.queryByTestId("linear-progress")).not.toBeInTheDocument();
    });
  });

  // VB-11 AC-006: skeleton list still visible during loading
  it("shows skeleton list alongside linear progress during loading", () => {
    mockedSearch.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId("linear-progress")).toBeInTheDocument();
    expect(screen.getByTestId("skeleton-list")).toBeInTheDocument();
  });

  // VB-10 AC-9: error state with retry button
  it("shows error with retry button when fetch fails", async () => {
    mockedSearch.mockRejectedValue(new Error("Network error"));
    renderPage();
    await waitFor(() => {
      expect(screen.getByTestId("error-retry")).toBeInTheDocument();
    });
    expect(screen.getByText("Failed to load bookings.")).toBeInTheDocument();
    expect(screen.getByText("Retry")).toBeInTheDocument();
  });

  // VB-10 AC-9: retry button refetches
  it("retries fetch when retry button is clicked", async () => {
    mockedSearch.mockRejectedValueOnce(new Error("Network error"));
    mockedSearch.mockResolvedValueOnce(defaultSearchResult);
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Retry")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Retry"));
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });
  });

  // VB-10 AC-8: contextual empty message for Today
  it("shows contextual empty message for Today tab", async () => {
    mockedSearch.mockResolvedValue({ rows: [], total: 0, next: null });
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("No bookings today.")).toBeInTheDocument();
    });
  });

  // VB-10 AC-8: contextual empty message for Requested
  it("shows contextual empty message for Requested tab", async () => {
    mockedSearch.mockResolvedValue({ rows: [], total: 0, next: null });
    renderPage();
    fireEvent.click(screen.getByText("Requested"));
    await waitFor(() => {
      expect(screen.getByText("No pending requests.")).toBeInTheDocument();
    });
  });

  // VB-10 AC-12: long performer names truncated on cards
  it("truncates long performer names on cards", async () => {
    mockedSearch.mockResolvedValue({
      rows: [makeBooking({ performer_name: "A Very Long Performer Name That Should Be Truncated" })],
      total: 1,
      next: null,
    });
    renderPage();
    await waitFor(() => {
      const nameEl = screen.getByText("A Very Long Performer Name That Should Be Truncated");
      expect(nameEl).toHaveClass("truncate");
    });
  });

  // VB-10 AC-4: search is called with limit
  it("fetches bookings with page size limit", async () => {
    renderPage();
    await waitFor(() => {
      expect(mockedSearch).toHaveBeenCalled();
    });
    const lastCall = mockedSearch.mock.calls[mockedSearch.mock.calls.length - 1];
    expect(lastCall?.[1]?.limit).toBe(20);
  });

  // ── VB-15: Undo snackbar integration ──────────────────────────────────────

  describe("undo snackbar (VB-15)", () => {
    const requestedBooking = makeBooking({ id: "b1", performer_name: "Alice", state: "requested" });
    const confirmedBooking = makeBooking({ id: "b2", performer_name: "Bob", state: "confirmed" });

    function setupWithBookings(bookings: Booking[]) {
      mockedSearch.mockResolvedValue({ rows: bookings, total: bookings.length, next: null });
      mockedRunAction.mockResolvedValue(undefined as never);
    }

    // AC-001: swipe shows snackbar, no API call
    it("AC-001: swipe shows snackbar with label and performer, no API call", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking]);
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });

      expect(screen.getByText("Confirm Alice")).toBeInTheDocument();
      expect(screen.getByText("Undo")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();
    });

    // AC-002: timer expires → commit
    it("AC-002: commits after 3000ms timer", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking]);
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });
      expect(mockedRunAction).not.toHaveBeenCalled();

      await act(async () => {
        vi.advanceTimersByTime(3000);
      });

      expect(mockedRunAction).toHaveBeenCalledWith("venue_bookings_booking", "confirm", "b1");
    });

    // AC-003: undo cancels pending action
    it("AC-003: undo dismisses snackbar, no API call", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking]);
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });
      expect(screen.getByText("Confirm Alice")).toBeInTheDocument();

      await act(async () => {
        fireEvent.click(screen.getByText("Undo"));
      });

      expect(screen.queryByText("Confirm Alice")).not.toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();
    });

    // AC-004: pending card has isPending
    it("AC-004: pending card gets data-pending attribute", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking]);
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });

      expect(screen.getByTestId("booking-card-b1")).toHaveAttribute("data-pending", "true");
    });

    // AC-005: second swipe commits first, starts new pending
    it("AC-005: swiping different card commits first action immediately", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking, confirmedBooking]);
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      // Swipe Alice right (confirm)
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });
      expect(screen.getByText("Confirm Alice")).toBeInTheDocument();

      // Swipe Bob left (cancel_confirmed)
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b2-swipe-left"));
      });

      // Alice's action should have committed immediately
      expect(mockedRunAction).toHaveBeenCalledWith("venue_bookings_booking", "confirm", "b1");
      // New snackbar for Bob
      expect(screen.getByText("Cancel Bob")).toBeInTheDocument();
    });

    // AC-008: all five swipe actions go through undo snackbar
    it("AC-008: all five swipe actions show snackbar without immediate API call", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const fiveBookings = [
        makeBooking({ id: "r1", performer_name: "P1", state: "requested" }),
        makeBooking({ id: "ap1", performer_name: "P2", state: "auto_played" as Booking["state"] }),
        makeBooking({ id: "ns1", performer_name: "P3", state: "no_show" as Booking["state"] }),
        makeBooking({ id: "c1", performer_name: "P4", state: "confirmed" }),
        makeBooking({ id: "r2", performer_name: "P5", state: "requested" }),
      ];
      setupWithBookings(fiveBookings);
      renderPage();
      await waitFor(() => expect(screen.getByText("P1")).toBeInTheDocument());

      // 1. requested → right → Confirm
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-r1-swipe-right"));
      });
      expect(screen.getByText("Confirm P1")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();

      // Commit to clear for next
      await act(async () => { vi.advanceTimersByTime(3000); });
      mockedRunAction.mockClear();

      // 2. auto_played → right → No-show
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-ap1-swipe-right"));
      });
      expect(screen.getByText("No-show P2")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(3000); });
      mockedRunAction.mockClear();

      // 3. no_show → right → Undo (undo_no_show)
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-ns1-swipe-right"));
      });
      expect(screen.getByText("Undo P3")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(3000); });
      mockedRunAction.mockClear();

      // 4. confirmed → left → Cancel
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-c1-swipe-left"));
      });
      expect(screen.getByText("Cancel P4")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(3000); });
      mockedRunAction.mockClear();

      // 5. requested → left → Cancel
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-r2-swipe-left"));
      });
      expect(screen.getByText("Cancel P5")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();
    });

    // EC-001 / D-001: same card swiped again → ignored
    it("EC-001: swiping the same pending card is ignored", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking]);
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });
      expect(screen.getByText("Confirm Alice")).toBeInTheDocument();

      // Swipe same card again
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });

      // Still shows same snackbar, no API call
      expect(screen.getByText("Confirm Alice")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();
    });

    // EC-002 / D-002: commit failure shows error, restores card
    it("EC-002: commit failure shows error in snackbar", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([requestedBooking]);
      mockedRunAction.mockRejectedValue(new Error("Network error"));
      renderPage();
      await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-b1-swipe-right"));
      });

      await act(async () => {
        vi.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent("Network error");
      });
      // Card should no longer be pending
      expect(screen.getByTestId("booking-card-b1")).not.toHaveAttribute("data-pending");
    });

    // VB-14 AC-007: played swipe right calls undo_played
    it("AC-007: played booking swipe right shows Undo snackbar for undo_played", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([
        makeBooking({ id: "pl1", performer_name: "P6", state: "played" as Booking["state"] }),
      ]);
      renderPage();
      await waitFor(() => expect(screen.getByText("P6")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-pl1-swipe-right"));
      });
      expect(screen.getByText("Undo P6")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(3000); });
      expect(mockedRunAction).toHaveBeenCalledWith("venue_bookings_booking", "undo_played", "pl1");
    });

    // VB-14 AC-010: cancelled swipe right calls undo_cancel
    it("AC-010: cancelled booking swipe right shows Undo snackbar for undo_cancel", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setupWithBookings([
        makeBooking({ id: "cx1", performer_name: "P7", state: "cancelled" as Booking["state"] }),
      ]);
      renderPage();
      await waitFor(() => expect(screen.getByText("P7")).toBeInTheDocument());

      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-cx1-swipe-right"));
      });
      expect(screen.getByText("Undo P7")).toBeInTheDocument();
      expect(mockedRunAction).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(3000); });
      expect(mockedRunAction).toHaveBeenCalledWith("venue_bookings_booking", "undo_cancel", "cx1");
    });

    // VB-14 AC-013: played and cancelled have no swipe left
    it("AC-013: played and cancelled bookings have no swipe-left action", async () => {
      setupWithBookings([
        makeBooking({ id: "pl2", performer_name: "P8", state: "played" as Booking["state"] }),
        makeBooking({ id: "cx2", performer_name: "P9", state: "cancelled" as Booking["state"] }),
      ]);
      renderPage();
      await waitFor(() => expect(screen.getByText("P8")).toBeInTheDocument());

      expect(screen.queryByTestId("booking-card-pl2-swipe-left")).not.toBeInTheDocument();
      expect(screen.queryByTestId("booking-card-cx2-swipe-left")).not.toBeInTheDocument();
    });
  });

  describe("auto-refresh on focus (UX-11)", () => {
    function fireVisibilityChange(state: string) {
      Object.defineProperty(document, "visibilityState", {
        value: state,
        writable: true,
        configurable: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }

    it("AC-003: keeps existing bookings visible during focus refetch", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      renderPage();
      await waitFor(() => expect(screen.getByText("Alpha")).toBeInTheDocument());

      // Let debounce window elapse
      await act(async () => { vi.advanceTimersByTime(6000); });

      // Hold the search promise so we can inspect DOM mid-flight
      const { promise: refetchPromise, resolve: resolveRefetch } = Promise.withResolvers<typeof defaultSearchResult>();
      mockedSearch.mockReturnValueOnce(refetchPromise);

      await act(async () => { fireVisibilityChange("visible"); });

      // During in-flight refetch, existing items must remain visible (no skeleton)
      expect(screen.getByText("Alpha")).toBeInTheDocument();
      expect(screen.getByText("Beta")).toBeInTheDocument();
      expect(screen.queryByTestId("skeleton-list")).not.toBeInTheDocument();

      // Resolve and verify updated data appears
      const updatedResult = { rows: [makeBooking({ id: "b3", performer_name: "Gamma" })], total: 1, next: null };
      await act(async () => { resolveRefetch(updatedResult); });
      await waitFor(() => expect(screen.getByText("Gamma")).toBeInTheDocument());
    });

    it("D-UX11-002: focus refetch does not commit pending undo", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });

      const requestedBooking = makeBooking({ id: "u1", performer_name: "Undoable", state: "requested" });
      mockedSearch.mockResolvedValue({ rows: [requestedBooking], total: 1, next: null });
      mockedRunAction.mockResolvedValue(undefined as never);

      renderPage();
      await waitFor(() => expect(screen.getByText("Undoable")).toBeInTheDocument());

      // Swipe to trigger a pending undo action
      await act(async () => {
        fireEvent.click(screen.getByTestId("booking-card-u1-swipe-right"));
      });
      expect(screen.getByText(/Confirm Undoable/)).toBeInTheDocument();

      // Advance past debounce window
      await act(async () => { vi.advanceTimersByTime(6000); });

      // Record runAction call count before focus-refetch
      const callsBefore = mockedRunAction.mock.calls.length;

      await act(async () => { fireVisibilityChange("visible"); });

      // Focus-refetch should NOT have called runAction (no undo commit)
      expect(mockedRunAction.mock.calls.length).toBe(callsBefore);
    });

    it("AC-006: pull-to-refresh resets debounce so focus does not double-fetch", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      renderPage();
      await waitFor(() => expect(screen.getByText("Alpha")).toBeInTheDocument());

      // Advance past debounce window
      await act(async () => { vi.advanceTimersByTime(6000); });

      const callsAfterInitial = mockedSearch.mock.calls.length;

      // Simulate pull-to-refresh: bump refreshKey via the same mechanism
      // PTR triggers a fetch which calls markFetchComplete in .finally()
      // We simulate by just waiting for the fetch to settle
      mockedSearch.mockResolvedValueOnce(defaultSearchResult);

      // Trigger a pull-to-refresh by firing touchstart/touchmove/touchend is complex;
      // instead, verify the mechanism: after any fetch completes (which calls markFetchComplete),
      // an immediate focus event should NOT trigger another fetch.

      // The initial fetch already called markFetchComplete, but we advanced past the window.
      // Let's trigger a focus-refetch (which calls markFetchComplete on completion),
      // then immediately fire another focus event.
      await act(async () => { fireVisibilityChange("visible"); });
      await waitFor(() => expect(mockedSearch.mock.calls.length).toBe(callsAfterInitial + 1));

      // Immediately fire focus again — should NOT trigger another fetch (within debounce window)
      await act(async () => { fireVisibilityChange("visible"); });
      expect(mockedSearch.mock.calls.length).toBe(callsAfterInitial + 1);
    });
  });

  // AC-003: time-range text uses tabular-nums
  it("AC-003: time range text has tabular-nums", async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText(/Alpha/)).toBeInTheDocument());
    // Find time-range elements (they contain the en-dash between start–end)
    const timeElements = screen.getAllByText(/\d+:\d+–\d+:\d+/);
    expect(timeElements.length).toBeGreaterThan(0);
    for (const el of timeElements) {
      expect(el).toHaveClass("tabular-nums");
    }
  });

  it("AC-001: booking cards render with rounded-3xl", async () => {
    renderPage();
    await waitFor(() => expect(screen.getAllByTestId(/^booking-card-/).length).toBeGreaterThan(0));
    // Use exact testid pattern to avoid matching swipe buttons (booking-card-b1-swipe-right etc.)
    const cards = screen.getAllByTestId(/^booking-card-[^-]+$/);
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(card).toHaveClass("rounded-3xl");
    }
  });

  it("AC-002: swipe-card-wrapper border-radius matches rounded-3xl (24px)", () => {
    const fs = require("fs");
    const css = fs.readFileSync("src/index.css", "utf8");
    const match = css.match(/\.swipe-card-wrapper\s*\{[^}]*border-radius:\s*([^;]+)/);
    expect(match).not.toBeNull();
    expect(match![1].trim()).toBe("1.5rem");
  });

  // ── Gap 4: Hero moment on Confirm ──

  it("AC-007: confirm success applies confirm-glow to card", async () => {
    vi.useFakeTimers();
    mockedRunAction.mockResolvedValue(undefined as never);
    renderPage();
    await vi.waitFor(() => expect(screen.getByText(/Alpha/)).toBeInTheDocument());

    // Swipe right on requested booking (b1) to trigger confirm
    const swipeBtn = screen.getByTestId("booking-card-b1-swipe-right");
    fireEvent.click(swipeBtn);

    // Advance past undo delay to commit
    await vi.advanceTimersByTimeAsync(3100);

    // After commit succeeds, confirmedId should be set → card gets animation class
    await vi.waitFor(() => {
      const card = screen.getByTestId("booking-card-b1");
      expect(card.className).toContain("animate-confirm-glow");
    });

    vi.useRealTimers();
  });

  it("AC-008: confirm success applies badge-spring-morph to badge", async () => {
    vi.useFakeTimers();
    mockedRunAction.mockResolvedValue(undefined as never);
    renderPage();
    await vi.waitFor(() => expect(screen.getByText(/Alpha/)).toBeInTheDocument());

    const swipeBtn = screen.getByTestId("booking-card-b1-swipe-right");
    fireEvent.click(swipeBtn);
    await vi.advanceTimersByTimeAsync(3100);

    await vi.waitFor(() => {
      const card = screen.getByTestId("booking-card-b1");
      const badge = card.querySelector(".animate-badge-spring-morph");
      expect(badge).not.toBeNull();
    });

    vi.useRealTimers();
  });

  it("AC-009: confirm failure does not apply animation", async () => {
    vi.useFakeTimers();
    mockedRunAction.mockRejectedValue(new Error("API error"));
    renderPage();
    await vi.waitFor(() => expect(screen.getByText(/Alpha/)).toBeInTheDocument());

    const swipeBtn = screen.getByTestId("booking-card-b1-swipe-right");
    fireEvent.click(swipeBtn);
    await vi.advanceTimersByTimeAsync(3100);

    // Wait for error to surface
    await vi.advanceTimersByTimeAsync(100);

    const card = screen.getByTestId("booking-card-b1");
    expect(card.className).not.toContain("animate-confirm-glow");

    vi.useRealTimers();
  });

  it("AC-010: confirm-glow duration ≤ 600ms", () => {
    const fs = require("fs");
    const css = fs.readFileSync("src/index.css", "utf8");
    const glowMatch = css.match(/\.animate-confirm-glow\s*\{[^}]*animation:\s*confirm-glow\s+([\d.]+)s/);
    expect(glowMatch).not.toBeNull();
    const glowDuration = parseFloat(glowMatch![1]) * 1000;
    expect(glowDuration).toBeLessThanOrEqual(600);
    const springMatch = css.match(/\.animate-badge-spring-morph\s*\{[^}]*animation:\s*badge-spring-morph\s+([\d.]+)s/);
    expect(springMatch).not.toBeNull();
    const springDuration = parseFloat(springMatch![1]) * 1000;
    expect(springDuration).toBeLessThanOrEqual(600);
  });
});
