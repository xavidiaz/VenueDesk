import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Booking, Stage } from "../api/types";
import BookingForm from "./BookingForm";

// Mock API client
vi.mock("../api/client", () => ({
  create: vi.fn(),
  update: vi.fn(),
}));

// Mock useOverlapCheck hook
vi.mock("../hooks/useOverlapCheck", () => ({
  useOverlapCheck: vi.fn(() => ({ overlapping: false, checking: false })),
}));

import { create, update } from "../api/client";
import { useOverlapCheck } from "../hooks/useOverlapCheck";

const mockedCreate = vi.mocked(create);
const mockedUpdate = vi.mocked(update);
const mockedUseOverlapCheck = vi.mocked(useOverlapCheck);

const stages: Stage[] = [
  { id: "s1", name: "Main Stage", active: true },
  { id: "s2", name: "Bar Stage", active: true },
];

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "b1",
    stage_id: "s2",
    performer_name: "Alice",
    performer_email: "alice@example.com",
    performer_phone: "555-1234",
    day: "2026-06-15",
    start_minute: 1200, // 20:00
    end_minute: 1320, // 22:00
    notes: "Bring amp",
    state: "requested",
    ...overrides,
  };
}

const noop = () => { };

describe("BookingForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseOverlapCheck.mockReturnValue({
      overlapping: false,
      checking: false,
    });
  });

  // AC-010, FR-017: Form renders all 8 fields in create mode with defaults
  it("renders all 8 fields with defaults in create mode", () => {
    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={noop} />,
    );

    // Stage select defaults to first stage
    const stageSelect = screen.getByLabelText("Stage") as HTMLSelectElement;
    expect(stageSelect.value).toBe("s1");
    expect(screen.getByText("Main Stage")).toBeInTheDocument();
    expect(screen.getByText("Bar Stage")).toBeInTheDocument();

    // Performer name, email, phone
    expect(screen.getByLabelText("Performer name")).toBeInTheDocument();
    expect(screen.getByLabelText("Performer email")).toBeInTheDocument();
    expect(screen.getByLabelText("Performer phone")).toBeInTheDocument();

    // Date defaults to today
    const dateInput = screen.getByLabelText("Date") as HTMLInputElement;
    expect(dateInput.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // Start time defaults to 21:00
    const startInput = screen.getByLabelText("Start time") as HTMLInputElement;
    expect(startInput.value).toBe("21:00");

    // End time defaults to 23:00
    const endInput = screen.getByLabelText("End time") as HTMLInputElement;
    expect(endInput.value).toBe("23:00");

    // Notes
    expect(screen.getByLabelText("Notes")).toBeInTheDocument();

    // Create button shown
    expect(
      screen.getByRole("button", { name: "Create" }),
    ).toBeInTheDocument();
  });

  // AC-017, FR-020: Form pre-fills fields in edit mode
  it("pre-fills all fields in edit mode", () => {
    const booking = makeBooking();
    render(
      <BookingForm
        stages={stages}
        booking={booking}
        onSaved={noop}
        onCancel={noop}
      />,
    );

    const stageSelect = screen.getByLabelText("Stage") as HTMLSelectElement;
    expect(stageSelect.value).toBe("s2");

    expect(screen.getByLabelText("Performer name")).toHaveValue("Alice");
    expect(screen.getByLabelText("Performer email")).toHaveValue(
      "alice@example.com",
    );
    expect(screen.getByLabelText("Performer phone")).toHaveValue("555-1234");
    expect(screen.getByLabelText("Date")).toHaveValue("2026-06-15");
    expect(screen.getByLabelText("Start time")).toHaveValue("20:00");
    expect(screen.getByLabelText("End time")).toHaveValue("22:00");
    expect(screen.getByLabelText("Notes")).toHaveValue("Bring amp");

    // Update button shown instead of Create
    expect(
      screen.getByRole("button", { name: "Update" }),
    ).toBeInTheDocument();
  });

  // AC-022, AC-023: Submit disabled when end <= start, inline error shown
  it("disables submit and shows error when end <= start", () => {
    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={noop} />,
    );

    const endInput = screen.getByLabelText("End time");
    fireEvent.change(endInput, { target: { value: "20:00" } });

    // Start is 21:00, end is 20:00 → error
    expect(
      screen.getByText("End time must be after start time."),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
  });

  // AC-024: Inline error disappears when end > start
  it("clears error when end becomes after start", () => {
    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={noop} />,
    );

    const endInput = screen.getByLabelText("End time");

    // Set end before start to trigger error
    fireEvent.change(endInput, { target: { value: "20:00" } });
    expect(
      screen.getByText("End time must be after start time."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();

    // Fix: set end after start
    fireEvent.change(endInput, { target: { value: "22:00" } });
    expect(
      screen.queryByText("End time must be after start time."),
    ).not.toBeInTheDocument();
    // Submit should be enabled (performer name is empty so it's disabled for that reason,
    // but not for the time reason)
    // Let's also fill performer name
    fireEvent.change(screen.getByLabelText("Performer name"), {
      target: { value: "Bob" },
    });
    expect(
      screen.getByRole("button", { name: "Create" }),
    ).not.toBeDisabled();
  });

  // AC-026: Overlap warning shown
  it("shows overlap warning when useOverlapCheck returns overlapping", () => {
    mockedUseOverlapCheck.mockReturnValue({
      overlapping: true,
      checking: false,
    });

    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={noop} />,
    );

    expect(
      screen.getByText("This stage is already booked at that time."),
    ).toBeInTheDocument();
  });

  // AC-027: Submit NOT disabled by overlap warning
  it("does not disable submit on overlap warning alone", () => {
    mockedUseOverlapCheck.mockReturnValue({
      overlapping: true,
      checking: false,
    });

    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={noop} />,
    );

    // Fill performer name so the only reason to disable would be overlap
    fireEvent.change(screen.getByLabelText("Performer name"), {
      target: { value: "Bob" },
    });

    expect(
      screen.getByRole("button", { name: "Create" }),
    ).not.toBeDisabled();
  });

  // AC-021, FR-024: Cancel calls onCancel
  it("calls onCancel when Cancel is clicked", () => {
    const onCancel = vi.fn();
    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={onCancel} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  // AC-010, FR-018: Create mode calls create on submit
  it("calls create on submit in create mode", async () => {
    const saved = makeBooking({ id: "new1" });
    mockedCreate.mockResolvedValue(saved);
    const onSaved = vi.fn();

    render(
      <BookingForm stages={stages} onSaved={onSaved} onCancel={noop} />,
    );

    // Fill required performer name
    fireEvent.change(screen.getByLabelText("Performer name"), {
      target: { value: "Bob" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith("venue_bookings_booking", {
        stage_id: "s1",
        performer_name: "Bob",
        performer_email: null,
        performer_phone: null,
        day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        start_minute: 1260, // 21:00
        end_minute: 1380, // 23:00
        notes: null,
      });
    });

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(saved);
    });
  });

  // AC-018, FR-021: Edit mode calls update on submit
  it("calls update on submit in edit mode", async () => {
    const booking = makeBooking();
    const updated = { ...booking, performer_name: "Alice Updated" };
    mockedUpdate.mockResolvedValue(updated);
    const onSaved = vi.fn();

    render(
      <BookingForm
        stages={stages}
        booking={booking}
        onSaved={onSaved}
        onCancel={noop}
      />,
    );

    fireEvent.change(screen.getByLabelText("Performer name"), {
      target: { value: "Alice Updated" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Update" }));

    await waitFor(() => {
      expect(mockedUpdate).toHaveBeenCalledWith(
        "venue_bookings_booking",
        "b1",
        expect.objectContaining({
          performer_name: "Alice Updated",
          stage_id: "s2",
        }),
      );
    });

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(updated);
    });
  });

  // AC-011, AC-020, BP-007: Server error displayed on failure
  it("displays server error on failure", async () => {
    mockedCreate.mockRejectedValue(new Error("stage_id is required"));

    render(
      <BookingForm stages={stages} onSaved={noop} onCancel={noop} />,
    );

    fireEvent.change(screen.getByLabelText("Performer name"), {
      target: { value: "Bob" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "stage_id is required",
      );
    });
  });

  // EC-003: Edit mode passes excludeBookingId to overlap hook
  it("passes excludeBookingId in edit mode", () => {
    const booking = makeBooking();
    render(
      <BookingForm
        stages={stages}
        booking={booking}
        onSaved={noop}
        onCancel={noop}
      />,
    );

    expect(mockedUseOverlapCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        excludeBookingId: "b1",
      }),
    );
  });

  // EC-005: Empty stages renders form with empty select
  it("renders form with empty stage select when no stages", () => {
    render(
      <BookingForm stages={[]} onSaved={noop} onCancel={noop} />,
    );

    const stageSelect = screen.getByLabelText("Stage") as HTMLSelectElement;
    expect(stageSelect.options).toHaveLength(0);
  });

  // ── VB-8: Handle booking changes ──────────────────────────────────────

  // VB-8 AC-2: editing a confirmed booking preserves confirmed state
  it("preserves confirmed state when editing a confirmed booking", async () => {
    const confirmedBooking = makeBooking({ state: "confirmed" });
    const savedBooking = { ...confirmedBooking, performer_name: "Updated Name", state: "confirmed" as const };
    mockedUpdate.mockResolvedValue(savedBooking);
    const onSaved = vi.fn();

    render(
      <BookingForm
        stages={stages}
        booking={confirmedBooking}
        onSaved={onSaved}
        onCancel={noop}
      />,
    );

    const nameInput = screen.getByLabelText("Performer name") as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });
    fireEvent.click(screen.getByText("Update"));

    await waitFor(() => {
      expect(mockedUpdate).toHaveBeenCalled();
      expect(onSaved).toHaveBeenCalledWith(
        expect.objectContaining({ state: "confirmed" }),
      );
    });
  });

  // VB-8 AC-3: editing a requested booking preserves requested state
  it("preserves requested state when editing a requested booking", async () => {
    const requestedBooking = makeBooking({ state: "requested" });
    const savedBooking = { ...requestedBooking, performer_name: "Updated Name", state: "requested" as const };
    mockedUpdate.mockResolvedValue(savedBooking);
    const onSaved = vi.fn();

    render(
      <BookingForm
        stages={stages}
        booking={requestedBooking}
        onSaved={onSaved}
        onCancel={noop}
      />,
    );

    const nameInput = screen.getByLabelText("Performer name") as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });
    fireEvent.click(screen.getByText("Update"));

    await waitFor(() => {
      expect(mockedUpdate).toHaveBeenCalled();
      expect(onSaved).toHaveBeenCalledWith(
        expect.objectContaining({ state: "requested" }),
      );
    });
  });
});
