import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import { describe, it, expect } from "vitest";
import Layout from "./Layout";

function renderWithRoute(initialPath = "/") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<div>home content</div>} />
          <Route path="bookings" element={<div>bookings content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Layout", () => {
  it("renders Outlet content", () => {
    renderWithRoute("/");
    expect(screen.getByText("home content")).toBeInTheDocument();
  });

  it("has full-width content area with padding", () => {
    const { container } = renderWithRoute("/");
    const main = container.querySelector("main");
    expect(main).toHaveClass("px-4");
  });

  it("does not render a bottom nav or top app bar", () => {
    const { container } = renderWithRoute("/");
    expect(container.querySelector("nav")).toBeNull();
    expect(container.querySelector("header")).toBeNull();
  });
});
