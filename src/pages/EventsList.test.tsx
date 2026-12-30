import "@testing-library/jest-dom/vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEBOUNCE_WINDOW_MS } from "../hooks/useRefreshOnFocus.ts";

vi.mock("../api/client", () => ({
  list: vi.fn(),
}));

import { list } from "../api/client";
import type { VenueEvent } from "../api/types";
import EventsList from "./EventsList";

const mockedList = vi.mocked(list);

function makeEvent(overrides: Partial<VenueEvent> = {}): VenueEvent {
  return {
    id: "e1",
    name: "Test Event",
    state: "draft",
    starts_at: "2099-12-28T18:00:00Z",
    ends_at: "2099-12-28T22:00:00Z",
    expected_people: 100,
    arrived_people: 0,
    ...overrides,
  } as VenueEvent;
}

const eventsData: VenueEvent[] = [
  makeEvent({ id: "e1", name: "Alpha Event" }),
  makeEvent({ id: "e2", name: "Beta Event", state: "announced" }),
];

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/events"]}>
      <EventsList />
    </MemoryRouter>,
  );
}

function fireVisibilityChange(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", {
    value: state,
    writable: true,
    configurable: true,
  });
  document.dispatchEvent(new Event("visibilitychange"));
}

/** Flush microtasks so resolved promises settle under fake timers. */
async function flushPromises() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
}

describe("EventsList", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mockedList.mockResolvedValue(eventsData);
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // AC-004: focus-triggered refetch applies to EventsList
  it("refetches events when tab becomes visible after debounce window", async () => {
    renderPage();

    // Wait for initial fetch to resolve
    await flushPromises();
    expect(screen.getByText("Alpha Event")).toBeInTheDocument();
    expect(mockedList).toHaveBeenCalledTimes(1);

    // Advance past debounce window
    await act(async () => {
      await vi.advanceTimersByTimeAsync(DEBOUNCE_WINDOW_MS + 100);
    });

    // Updated data for the refetch
    const updatedEvents = [
      makeEvent({ id: "e1", name: "Alpha Event Updated" }),
      makeEvent({ id: "e3", name: "Gamma Event" }),
    ];
    mockedList.mockResolvedValue(updatedEvents);

    // Fire visibility change → triggers refetch
    await act(async () => {
      fireVisibilityChange("visible");
    });

    // Flush the refetch promise
    await flushPromises();

    expect(mockedList).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Alpha Event Updated")).toBeInTheDocument();
  });
});
