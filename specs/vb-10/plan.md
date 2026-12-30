# Plan: VB-10 — Action button loading indicator

Status: Approved 2026-12-30
Spec: [spec.md](spec.md) · Approved by (developers): — · Date: 2026-12-30

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-30 | Draft | Initial plan |

## Summary

Add a `loading` prop to `ActionButton` that renders a daisyUI spinner before the label and forces disabled. `BookingDetailPanel` passes `loading={busy}` to every action button that calls `act()`, excluding the synchronous Edit button.

## Technical context
- Stack: React + TypeScript, Tailwind CSS + daisyUI
- Files: `src/components/ui.tsx` (ActionButton), `src/components/BookingDetailPanel.tsx` (consumer)
- Tests: Vitest + @testing-library/react; existing test file `src/components/BookingDetailPanel.test.tsx`

## Architecture and boundaries

**ActionButton** (ui.tsx): Add optional `loading?: boolean` prop. When true:
- Render `<span className="loading loading-spinner loading-{size}"></span>` before `{children}`, where size maps `sm` → `loading-xs`, `md` → `loading-sm` (per NFR-002).
- Force `disabled={true}` regardless of the `disabled` prop (FR-003).

**BookingDetailPanel**: Add `loading={busy}` to every `ActionButton` that triggers `act()`. The Edit button (line 146, `onClick={onEdit}`) does not get `loading` (FR-005).

No new components, no new files, no new dependencies.

## Risks
| Risk | Mitigation |
|---|---|
| daisyUI `loading` classes not available | Spec assumes they are (Assumptions section); verify in existing Tailwind config or rendered output |
| Spinner size mismatch with button | NFR-002 defines exact mapping; test verifies class presence |

## Test strategy
- **Unit (ActionButton):** Render with `loading={true}` → assert spinner class present, button disabled. Render without `loading` → no spinner, button enabled. Render with `loading={true}` and `size="sm"` → `loading-xs` class.
- **Integration (BookingDetailPanel):** Click Confirm → spinner appears during pending `act()`, disappears after resolve. Edit button never shows spinner.
- **Regression:** Existing BookingDetailPanel tests must stay green (they don't set `loading`, so EC-001 covers backward compatibility).

## Traceability
| AC | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|
| AC-1 | T-001, T-002 | `ActionButton shows spinner and is disabled when loading` / `BookingDetailPanel shows spinner during async action` | `pnpm test` | Todo |
| AC-2 | T-002 | `BookingDetailPanel removes spinner after action completes` | `pnpm test` | Todo |
| AC-3 | T-001 | `ActionButton renders without spinner when loading is false or omitted` | `pnpm test` | Todo |

## Review checklist
- [x] Nothing missing from the spec
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test
