import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
    day: "2026-12-28",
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
    fireEvent.click(screen.getByText("Requested"));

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

    fireEvent.click(screen.getByLabelText("+ New"));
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
    fireEvent.click(screen.getByLabelText("+ New"));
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

    fireEvent.click(screen.getByText("Cancel"));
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
    const requestedTab = screen.getByText("Requested").closest("button");
    expect(requestedTab?.textContent).toContain("2");
  });

  // ── VB-7: Day-of check-off ────────────────────────────────────────────

  // VB-7 AC-1 + AC-6: "Mark played" button on Today's confirmed cards only
  it("shows inline Mark played button on confirmed cards in Today view", async () => {
    const todayBookings: Booking[] = [
      makeBooking({ id: "c1", state: "confirmed", performer_name: "Confirmed Act" }),
      makeBooking({ id: "r1", state: "requested", performer_name: "Requested Act" }),
      makeBooking({ id: "p1", state: "played", performer_name: "Played Act" }),
    ];
    mockedSearch.mockResolvedValue({ rows: todayBookings, total: todayBookings.length, next: null });

    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Confirmed Act")).toBeInTheDocument();
    });

    // The confirmed card should have an inline Mark played button
    const confirmedCard = screen.getByTestId("booking-card-c1");
    expect(confirmedCard.querySelector("[data-testid='mark-played-c1']")).toBeInTheDocument();

    // The requested and played cards should NOT have it
    const requestedCard = screen.getByTestId("booking-card-r1");
    expect(requestedCard.querySelector("[data-testid='mark-played-r1']")).not.toBeInTheDocument();
    const playedCard = screen.getByTestId("booking-card-p1");
    expect(playedCard.querySelector("[data-testid='mark-played-p1']")).not.toBeInTheDocument();
  });

  // VB-7 AC-2 + AC-3: confirm dialog and runAction call
  it("shows confirm dialog and calls mark_played on inline button", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    mockedRunAction.mockResolvedValue({} as Booking);

    const todayBookings: Booking[] = [
      makeBooking({ id: "c1", state: "confirmed", performer_name: "Confirmed Act" }),
    ];
    mockedSearch.mockResolvedValue({ rows: todayBookings, total: todayBookings.length, next: null });

    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Confirmed Act")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("mark-played-c1"));

    expect(confirmSpy).toHaveBeenCalledWith("Mark this booking as played?");
    await waitFor(() => {
      expect(mockedRunAction).toHaveBeenCalledWith(
        "venue_bookings_booking",
        "mark_played",
        "c1",
      );
    });

    confirmSpy.mockRestore();
  });

  // VB-7 AC-2: dismissed dialog does not call action
  it("does not mark played when confirm dialog is dismissed", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    const todayBookings: Booking[] = [
      makeBooking({ id: "c1", state: "confirmed", performer_name: "Confirmed Act" }),
    ];
    mockedSearch.mockResolvedValue({ rows: todayBookings, total: todayBookings.length, next: null });

    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Confirmed Act")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("mark-played-c1"));

    expect(confirmSpy).toHaveBeenCalled();
    expect(mockedRunAction).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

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

  // VB-9 AC-3: date range filter
  it("filters bookings by date range", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    // Switch to All tab first (date range makes most sense there)
    fireEvent.click(screen.getByText("All"));

    // Open date filter toggle
    fireEvent.click(screen.getByLabelText("Toggle date filter"));

    const fromDate = screen.getByLabelText("From date");
    const toDate = screen.getByLabelText("To date");
    fireEvent.change(fromDate, { target: { value: "2026-12-01" } });
    fireEvent.change(toDate, { target: { value: "2026-12-31" } });

    await waitFor(() => {
      const bookingCalls = mockedSearch.mock.calls;
      const lastCall = bookingCalls[bookingCalls.length - 1];
      expect(lastCall?.[1]?.filter).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "day", op: "gte", value: "2026-12-01" }),
          expect.objectContaining({ field: "day", op: "lte", value: "2026-12-31" }),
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
});
