import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import SwipeableCard from "./SwipeableCard";

// Mock useSwipeAction to avoid pointer event complexity
vi.mock("../hooks/useSwipeAction", () => ({
  useSwipeAction: () => ({
    offset: 0,
    swiping: false,
    busy: false,
    onPointerDown: () => {},
    onPointerMove: () => {},
    onPointerUp: () => {},
    onPointerCancel: () => {},
    onContextMenu: () => {},
  }),
}));

describe("SwipeableCard isPending prop", () => {
  // AC-004: pending card at ~50% opacity
  it("AC-004: applies opacity-50 and pointer-events-none when isPending is true", () => {
    render(
      <SwipeableCard isPending data-testid="card">
        <div>Content</div>
      </SwipeableCard>,
    );
    const wrapper = screen.getByTestId("card");
    // The inner sliding div is the second child of wrapper
    const inner = wrapper.children[0] as HTMLElement;
    expect(inner.className).toContain("opacity-50");
    expect(inner.className).toContain("pointer-events-none");
  });

  it("AC-004: does not apply opacity or pointer-events-none when isPending is false", () => {
    render(
      <SwipeableCard isPending={false} data-testid="card">
        <div>Content</div>
      </SwipeableCard>,
    );
    const wrapper = screen.getByTestId("card");
    const inner = wrapper.children[0] as HTMLElement;
    expect(inner.className).not.toContain("opacity-50");
    expect(inner.className).not.toContain("pointer-events-none");
  });

  it("AC-004: does not apply pending styles by default", () => {
    render(
      <SwipeableCard data-testid="card">
        <div>Content</div>
      </SwipeableCard>,
    );
    const wrapper = screen.getByTestId("card");
    const inner = wrapper.children[0] as HTMLElement;
    expect(inner.className).not.toContain("pointer-events-none");
  });
});
