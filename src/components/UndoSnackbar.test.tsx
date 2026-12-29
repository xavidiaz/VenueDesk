import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UndoSnackbar } from "./UndoSnackbar";

describe("UndoSnackbar", () => {
  // AC-007: renders message and Undo button
  it("renders message text and an Undo button", () => {
    render(<UndoSnackbar message="Confirm Alice" onUndo={() => {}} />);
    expect(screen.getByText("Confirm Alice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  // AC-007: calls onUndo when Undo is clicked
  it("calls onUndo when Undo button is clicked", () => {
    const onUndo = vi.fn();
    render(<UndoSnackbar message="Confirm Alice" onUndo={onUndo} />);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  // AC-007: positioned above FAB (bottom ≥ 6 rem via bottom-24)
  it("has fixed positioning with bottom-24 class (above FAB)", () => {
    render(<UndoSnackbar message="Confirm Alice" onUndo={() => {}} />);
    const snackbar = screen.getByRole("status");
    expect(snackbar).toHaveClass("fixed", "bottom-24", "z-40");
  });

  // D-002: error state shows error styling, no Undo button
  it("renders error styling and no Undo button when error is set", () => {
    render(
      <UndoSnackbar message="Confirm Alice" onUndo={() => {}} error="Network error" />,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("bg-error");
    expect(screen.getByText("Network error")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  // D-002: error state also positioned above FAB
  it("positions error snackbar above FAB", () => {
    render(
      <UndoSnackbar message="Confirm Alice" onUndo={() => {}} error="Failed" />,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("fixed", "bottom-24", "z-40");
  });
});
