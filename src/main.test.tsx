import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";
import Layout from "./Layout";

// Mock all page components to isolate routing
vi.mock("./pages/BookingsPage", () => ({
  default: () => <div data-testid="bookings-page">BookingsPage</div>,
}));
vi.mock("./pages/EventsList", () => ({
  default: () => <div>EventsList</div>,
}));
vi.mock("./pages/EventDetail", () => ({
  default: () => <div>EventDetail</div>,
}));
vi.mock("./pages/EventNew", () => ({
  default: () => <div>EventNew</div>,
}));
vi.mock("./pages/Door", () => ({
  default: () => <div>Door</div>,
}));

import BookingsPage from "./pages/BookingsPage";
import EventsList from "./pages/EventsList";
import EventDetail from "./pages/EventDetail";
import EventNew from "./pages/EventNew";
import Door from "./pages/Door";

// Replicate the route tree from main.tsx so we test the actual structure
function AppRoutes({ initialEntries }: { initialEntries: string[] }) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<BookingsPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="events" element={<EventsList />} />
          <Route path="events/new" element={<EventNew />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="door" element={<Door />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("Routing", () => {
  // AC-001, FR-001: /bookings renders BookingsPage
  it("/bookings renders BookingsPage", () => {
    render(<AppRoutes initialEntries={["/bookings"]} />);
    expect(screen.getByTestId("bookings-page")).toBeInTheDocument();
  });

  // AC-002, FR-002, D-002: /bookings/new does not exist
  it("/bookings/new does not match any route", () => {
    render(<AppRoutes initialEntries={["/bookings/new"]} />);
    expect(screen.queryByTestId("bookings-page")).not.toBeInTheDocument();
  });

  // AC-002, FR-002, D-002: /bookings/:id does not exist
  it("/bookings/:id does not match any route", () => {
    render(<AppRoutes initialEntries={["/bookings/abc123"]} />);
    expect(screen.queryByTestId("bookings-page")).not.toBeInTheDocument();
  });
});
