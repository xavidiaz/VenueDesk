# Tasks: Auto-played, no-show, and undo actions (VB-14)

Plan: [plan.md](plan.md) · Statuses: Todo → Done (agent) → Verified (evidence) · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | `undo_played` and `undo_cancel` actions available via swipe and detail panel | AC-007, AC-008, AC-009, AC-010, AC-011, AC-012, AC-013 | – | `pnpm vitest run` | Verified | 134 tests pass, audit PASS on all 7 ACs |
| T-002 | Full verification pass: all ACs confirmed | AC-001–AC-014 | T-001 | `pnpm test` + manual review | Verified | Auditor confirmed AC-001–014 all PASS; `mark_played` absent from src/ |

## Task details

### T-001 – Add undo_played and undo_cancel swipe + detail panel actions
- **Inputs:** `specs/vb-14/spec.md` (AC-007–AC-013), `src/pages/BookingsPage.tsx` (swipeHandlers at ~line 258), `src/components/BookingDetailPanel.tsx` (action buttons at ~line 125)
- **Outcome:** Two changes:
  1. In `swipeHandlers()`, the `rightDef` ternary adds `ds === "played"` → `{ action: "undo_played", label: "Undo" }` and `ds === "cancelled"` → `{ action: "undo_cancel", label: "Undo" }` (after `no_show`, before the final `undefined`).
  2. In `BookingDetailPanel`, add two conditional button blocks after the existing `no_show` block:
     - `booking.state === "played"` → `<ActionButton>Undo Played</ActionButton>` calling `act("undo_played")`
     - `booking.state === "cancelled"` → `<ActionButton>Undo Cancel</ActionButton>` calling `act("undo_cancel")`
  3. Tests in `BookingsPage.test.tsx` and `BookingDetailPanel.test.tsx` for the new states, following the existing test patterns for `no_show`/`undo_no_show`.
- **Covers:** AC-007, AC-008, AC-009, AC-010, AC-011, AC-012, AC-013
- **Out of bounds:** `getDisplayState()`, `booking.ts`, API client, undo snackbar, any `mark_played` UI, swipe-left on played/cancelled/no_show
- **Verify:** `pnpm test` — new tests pass, existing tests green

### T-002 – Full verification pass
- **Inputs:** spec.md (all ACs), test output from T-001
- **Outcome:** Every AC confirmed with evidence. Traceability table in plan.md updated.
- **Covers:** AC-001–AC-014
- **Out of bounds:** Code changes (this is verification only)
- **Verify:** `pnpm test` (full suite green) + manual check that `mark_played` does not appear in UI code
