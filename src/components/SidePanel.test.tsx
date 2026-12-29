import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SidePanel } from "./SidePanel";

describe("SidePanel", () => {
  // AC-008, FR-012: renders children when open
  it("renders children when open is true", () => {
    render(
      <SidePanel open={true} onClose={() => {}}>
        <p>Panel content</p>
      </SidePanel>,
    );
    expect(screen.getByText("Panel content")).toBeInTheDocument();
  });

  // AC-009 (inverse): does not render children when closed
  it("does not render children when open is false", () => {
    render(
      <SidePanel open={false} onClose={() => {}}>
        <p>Panel content</p>
      </SidePanel>,
    );
    expect(screen.queryByText("Panel content")).not.toBeInTheDocument();
  });

  // FR-035, AC-009: backdrop click closes panel
  it("calls onClose when backdrop is clicked", () => {
    const onClose = vi.fn();
    render(
      <SidePanel open={true} onClose={onClose}>
        <p>Content</p>
      </SidePanel>,
    );
    const backdrop = document.querySelector("[aria-hidden='true']")!;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // FR-011, AC-009: close button clicks close panel
  it("calls onClose when close button is clicked", () => {
    const onClose = vi.fn();
    render(
      <SidePanel open={true} onClose={onClose}>
        <p>Content</p>
      </SidePanel>,
    );
    fireEvent.click(screen.getByLabelText("Close panel"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // FR-034: mobile full-width — panel has w-full class and md:max-w-md
  it("renders panel with full-width and md:max-w-md for responsive behavior", () => {
    render(
      <SidePanel open={true} onClose={() => {}}>
        <p>Content</p>
      </SidePanel>,
    );
    const panel = document.querySelector(".relative.z-10")!;
    expect(panel).toHaveClass("w-full");
    expect(panel.className).toContain("md:max-w-md");
  });
});
