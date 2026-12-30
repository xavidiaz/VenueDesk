import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionButton, LinearProgress } from "./ui";

describe("ActionButton", () => {
  // AC-1 / FR-002 / FR-003: spinner shown and button disabled when loading
  it("shows spinner and is disabled when loading={true}", () => {
    render(<ActionButton loading={true}>Save</ActionButton>);
    const button = screen.getByRole("button", { name: /Save/ });
    expect(button).toBeDisabled();
    const spinner = button.querySelector(".loading-spinner");
    expect(spinner).toBeInTheDocument();
  });

  // AC-3 / EC-001: no spinner when loading omitted
  it("renders without spinner when loading is omitted", () => {
    render(<ActionButton>Save</ActionButton>);
    const button = screen.getByRole("button", { name: /Save/ });
    expect(button).toBeEnabled();
    const spinner = button.querySelector(".loading-spinner");
    expect(spinner).not.toBeInTheDocument();
  });

  // NFR-002: sm buttons use loading-xs
  it("uses loading-xs for sm buttons", () => {
    render(
      <ActionButton loading={true} size="sm">
        Save
      </ActionButton>,
    );
    const button = screen.getByRole("button", { name: /Save/ });
    const spinner = button.querySelector(".loading-spinner");
    expect(spinner).toHaveClass("loading-xs");
    expect(spinner).not.toHaveClass("loading-sm");
  });

  // NFR-002: md buttons use loading-sm
  it("uses loading-sm for md buttons", () => {
    render(<ActionButton loading={true}>Save</ActionButton>);
    const button = screen.getByRole("button", { name: /Save/ });
    const spinner = button.querySelector(".loading-spinner");
    expect(spinner).toHaveClass("loading-sm");
  });

  // EC-002: both loading and disabled true
  it("is disabled when both loading and disabled are true", () => {
    render(
      <ActionButton loading={true} disabled={true}>
        Save
      </ActionButton>,
    );
    const button = screen.getByRole("button", { name: /Save/ });
    expect(button).toBeDisabled();
    expect(button.querySelector(".loading-spinner")).toBeInTheDocument();
  });
});

describe("LinearProgress", () => {
  // VB-11 AC-004: renders an indeterminate progress bar
  it("renders with progressbar role and animated bar", () => {
    render(<LinearProgress />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveAttribute("data-testid", "linear-progress");
    expect(bar.querySelector(".linear-progress-bar")).toBeInTheDocument();
  });
});
