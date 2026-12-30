# Plan: Auto-played, no-show, and undo actions (VB-14)

Status: Draft
Spec: [spec.md](spec.md) · Approved by (developers): — · Date: 2026-12-30

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-30 | Draft | Initial plan |

## Summary

AC-001 through AC-006, AC-013, and AC-014 are already implemented and working. The remaining work adds two undo actions (`undo_played`, `undo_cancel`) to the swipe handler and detail panel, following the identical pattern already used for `undo_no_show`. All actions route through the existing undo snackbar (VB-15).

## Technical context
- Stack: React + TypeScript, Vite, DaisyUI
- Storage: obop backend via `/api` proxy; no local state beyond React state + React Query cache
- External dependencies: obop ≥ 0.3.0 with `undo_played` and `undo_cancel` actions (SpaceCorps/obop#437)

## Architecture and boundaries

No new components or files. Changes touch two existing locations:

1. **`src/pages/BookingsPage.tsx` — `swipeHandlers()`** (lines 258–262): Add `played` → `undo_played` and `cancelled` → `undo_cancel` to the `rightDef` ternary chain.
2. **`src/components/BookingDetailPanel.tsx`** (lines 125–134 area): Add conditional button blocks for `played` and `cancelled` states, following the existing pattern for `no_show`/`auto_played`.

The `runAction` call and undo snackbar (`startAction`) already handle arbitrary action strings. No API client changes needed — `runAction("venue_bookings_booking", "undo_played", id)` and `runAction("venue_bookings_booking", "undo_cancel", id)` will work as-is.

List refresh after success is already handled by the undo snackbar's `onComplete` callback which invalidates the booking query.

## Risks
| Risk | Mitigation |
|---|---|
| obop doesn't have `undo_played`/`undo_cancel` actions yet | Spec assumes obop#437 is merged; verify endpoint exists before demo |
| Ternary chain in `swipeHandlers` grows unwieldy | Acceptable at 6 entries; refactor is out of scope |

## Test strategy
- Unit: Existing `BookingDetailPanel.test.tsx` and `BookingsPage.test.tsx` — add cases for `played` and `cancelled` states
- Integration: Manual swipe on `played`/`cancelled` bookings against running obop
- Regression: Full existing test suite must stay green
- Fixed inputs: Tests use static booking objects with explicit `state`/`day`/`end_minute`

## Traceability
| AC | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|
| AC-001 | — (existing) | `booking.test.ts: auto_played derivation` | — | Verified |
| AC-002 | — (existing) | `booking.test.ts: confirmed display` | — | Verified |
| AC-003 | — (existing) | `BookingsPage.test.tsx: auto_played swipe right` | — | Verified |
| AC-004 | — (existing) | `BookingDetailPanel.test.tsx: auto_played no-show button` | — | Verified |
| AC-005 | — (existing) | `BookingsPage.test.tsx: no_show swipe right` | — | Verified |
| AC-006 | — (existing) | `BookingDetailPanel.test.tsx: no_show undo button` | — | Verified |
| AC-007 | T-001 | `BookingsPage.test.tsx: played swipe right calls undo_played` | `pnpm test` | Todo |
| AC-008 | T-001 | `BookingDetailPanel.test.tsx: played shows Undo Played button` | `pnpm test` | Todo |
| AC-009 | T-001 | (refresh handled by undo snackbar — no new test needed) | — | Todo |
| AC-010 | T-001 | `BookingsPage.test.tsx: cancelled swipe right calls undo_cancel` | `pnpm test` | Todo |
| AC-011 | T-001 | `BookingDetailPanel.test.tsx: cancelled shows Undo Cancel button` | `pnpm test` | Todo |
| AC-012 | T-001 | (refresh handled by undo snackbar — no new test needed) | — | Todo |
| AC-013 | T-001 | `BookingsPage.test.tsx: played swipe left is undefined` | `pnpm test` | Todo |
| AC-014 | — (existing) | (mark_played never added) | — | Verified |

## Review checklist
- [x] Nothing missing from the spec
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test
