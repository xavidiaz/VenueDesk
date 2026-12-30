import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Booking } from "../api/types";
import BookingDetailPanel from "./BookingDetailPanel";

vi.mock("../api/client", () => ({
  runAction: vi.fn(),
}));

import { runAction } from "../api/client";

const mockedRunAction = vi.mocked(runAction);

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "b1",
    stage_id: "s1",
    performer_name: "Alice",
    day: "2099-06-15",
    start_minute: 1260,
    end_minute: 1380,
    state: "requested",
    ...overrides,
  };
}

const noop = () => { };

describe("BookingDetailPanel", () => {
  // AC-012: requested → Confirm + Cancel
  it("shows Confirm and Cancel buttons for requested booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.getByText("Confirm")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(screen.queryByText("Mark Played")).not.toBeInTheDocument();
  });

  // AC-013: confirmed → Cancel (no Mark Played — VB-14 auto-played)
  it("shows Cancel button for confirmed booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "confirmed" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(screen.queryByText("Mark Played")).not.toBeInTheDocument();
    expect(screen.queryByText("Confirm")).not.toBeInTheDocument();
  });

  // AC-014: played → no action buttons, no Edit
  it("shows no action or edit buttons for played booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "played" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.queryByText("Confirm")).not.toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
    expect(screen.queryByText("Mark Played")).not.toBeInTheDocument();
    expect(screen.queryByText("Edit")).not.toBeInTheDocument();
  });

  // AC-014: cancelled → no action buttons, no Edit
  it("shows no action or edit buttons for cancelled booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "cancelled" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.queryByText("Confirm")).not.toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
    expect(screen.queryByText("Mark Played")).not.toBeInTheDocument();
    expect(screen.queryByText("Edit")).not.toBeInTheDocument();
  });

  // AC-016: Edit shown for requested/confirmed
  it("shows Edit button for requested booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.getByText("Edit")).toBeInTheDocument();
  });

  it("shows Edit button for confirmed booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "confirmed" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.getByText("Edit")).toBeInTheDocument();
  });

  // AC-016: Edit calls onEdit
  it("calls onEdit when Edit is clicked", () => {
    const onEdit = vi.fn();
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={onEdit}
      />,
    );
    fireEvent.click(screen.getByText("Edit"));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  // AC-015: state action calls runAction and onStateChanged
  it("calls runAction and onStateChanged on Confirm", async () => {
    mockedRunAction.mockResolvedValueOnce({});
    const onStateChanged = vi.fn();
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={onStateChanged}
        onEdit={noop}
      />,
    );
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() => expect(onStateChanged).toHaveBeenCalledOnce());
    expect(mockedRunAction).toHaveBeenCalledWith(
      "venue_bookings_booking",
      "confirm",
      "b1",
    );
  });

  // EC-002 / BP-007: server error displayed as-is
  it("displays server error on action failure", async () => {
    mockedRunAction.mockRejectedValueOnce(
      new Error("Booking is immutable in state played"),
    );
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() =>
      expect(
        screen.getByText("Booking is immutable in state played"),
      ).toBeInTheDocument(),
    );
  });

  // FR-013: displays booking details
  it("displays booking detail fields", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({
          performer_email: "alice@example.com",
          performer_phone: "+1234",
          notes: "Bring drums",
        })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.getByText("Main Stage")).toBeInTheDocument();
    expect(screen.getByText("alice@example.com")).toBeInTheDocument();
    expect(screen.getByText("+1234")).toBeInTheDocument();
    expect(screen.getByText("Bring drums")).toBeInTheDocument();
  });

  // FR-013: optional fields hidden when absent
  it("hides optional fields when not present", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking()}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    expect(screen.queryByText("Email")).not.toBeInTheDocument();
    expect(screen.queryByText("Phone")).not.toBeInTheDocument();
    expect(screen.queryByText("Notes")).not.toBeInTheDocument();
  });

  // ── VB-6: Review and confirm a booking request ────────────────────────

  // VB-6 AC-4: overlap warning on detail view
  it("shows overlap warning when overlapping bookings exist", () => {
    const overlapping: Booking[] = [
      makeBooking({ id: "other", performer_name: "Bob", start_minute: 1300, end_minute: 1400 }),
    ];
    render(
      <BookingDetailPanel
        booking={makeBooking()}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
        overlappingBookings={overlapping}
      />,
    );
    expect(screen.getByText(/Overlaps with Bob/)).toBeInTheDocument();
    expect(screen.getByText(/21:40–23:20/)).toBeInTheDocument();
  });

  // VB-6 AC-4: no overlap warning when no overlaps
  it("shows no overlap warning when no overlapping bookings", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking()}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
        overlappingBookings={[]}
      />,
    );
    expect(screen.queryByText(/Overlaps with/)).not.toBeInTheDocument();
  });

  // VB-6 AC-6: cancel calls action directly (no confirm dialog — undo snackbar handles mistakes)
  it("calls cancel_requested when Cancel is clicked on requested booking", async () => {
    mockedRunAction.mockResolvedValue({} as Booking);

    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );

    fireEvent.click(screen.getByText("Cancel"));

    await waitFor(() => {
      expect(mockedRunAction).toHaveBeenCalledWith(
        "venue_bookings_booking",
        "cancel_requested",
        "b1",
      );
    });
  });

  // VB-14: auto-played booking shows Mark No-show button
  it("shows Mark No-show button for auto-played booking", () => {
    // Use a past date so getDisplayState returns auto_played
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "confirmed", day: "2020-01-01", end_minute: 1380 })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );

    expect(screen.getByText("Mark No-show")).toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
    expect(screen.queryByText("Mark Played")).not.toBeInTheDocument();
  });

  // VB-14: no_show booking shows Undo No-show button
  it("shows Undo No-show button for no_show booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "no_show" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );

    expect(screen.getByText("Undo No-show")).toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
  });

  // VB-14 AC-008: played booking shows Undo Played button
  it("shows Undo Played button for played booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "played" as Booking["state"] })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );

    expect(screen.getByText("Undo Played")).toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
    expect(screen.queryByText("Mark Played")).not.toBeInTheDocument();
  });

  // VB-14 AC-011: cancelled booking shows Undo Cancel button
  it("shows Undo Cancel button for cancelled booking", () => {
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "cancelled" as Booking["state"] })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );

    expect(screen.getByText("Undo Cancel")).toBeInTheDocument();
    expect(screen.queryByText("Cancel")).not.toBeInTheDocument();
  });

  // ── VB-10: Action button loading indicator ──────────────────────────

  // VB-10 AC-1: spinner on action buttons during async action
  it("shows spinner on action buttons during async action", async () => {
    const { promise, resolve: resolveAction } = Promise.withResolvers<unknown>();
    mockedRunAction.mockReturnValueOnce(promise);
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    fireEvent.click(screen.getByText("Confirm"));
    // While action is in-flight, spinners should be present on action buttons
    await waitFor(() => {
      const confirmBtn = screen.getByText("Confirm").closest("button")!;
      expect(confirmBtn.querySelector(".loading-spinner")).toBeInTheDocument();
      expect(confirmBtn).toBeDisabled();
    });
    resolveAction({});
  });

  // VB-10 AC-2: spinner removed after action completes
  it("removes spinner after action completes", async () => {
    mockedRunAction.mockResolvedValueOnce({});
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() => {
      const confirmBtn = screen.getByText("Confirm").closest("button")!;
      expect(confirmBtn.querySelector(".loading-spinner")).not.toBeInTheDocument();
    });
  });

  // VB-10 FR-005 / EC-003: Edit button does not show spinner
  it("Edit button does not show spinner", async () => {
    const { promise, resolve: resolveAction } = Promise.withResolvers<unknown>();
    mockedRunAction.mockReturnValueOnce(promise);
    render(
      <BookingDetailPanel
        booking={makeBooking({ state: "requested" })}
        stageName="Main Stage"
        onStateChanged={noop}
        onEdit={noop}
      />,
    );
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() => {
      const confirmBtn = screen.getByText("Confirm").closest("button")!;
      expect(confirmBtn.querySelector(".loading-spinner")).toBeInTheDocument();
    });
    // Edit button should NOT have a spinner
    const editBtn = screen.getByText("Edit").closest("button")!;
    expect(editBtn.querySelector(".loading-spinner")).not.toBeInTheDocument();
    expect(editBtn).toBeEnabled();
    resolveAction({});
  });
});
