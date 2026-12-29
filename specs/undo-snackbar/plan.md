# Plan: Undo snackbar for swipe actions (VB-15)

Status: Approved
Spec: [spec.md](spec.md) · Approved by: Javier · Date: 2026-12-29

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-29 | Draft | Initial plan |

## Summary

Swipe actions on the bookings page currently fire the API immediately. This feature interposes a 3 s pending state with a snackbar offering "Undo". Three new units: a `usePendingAction` hook (timer + state machine), an `UndoSnackbar` component (display), and wiring changes in `BookingsPage` to route swipes through the pending flow instead of calling `runAction` directly.

## Technical context
- Stack: React 19, TypeScript, Vite, Tailwind CSS 4, DaisyUI 5, Vitest
- No server changes; purely client-side deferred commit
- API: `runAction(model, action, id)` from `src/api/client.ts`
- Existing hook `useSwipeAction` is **not modified** (BP-001, AC-009)

## Architecture and boundaries

### New: `usePendingAction` hook (`src/hooks/usePendingAction.ts`)

Owns the pending-action state machine. Interface:

- `startAction(bookingId, action, performerName, commitFn)` — sets pending state, starts 3 s timer. If another action is already pending, commits it first (FR-006). Same card re-swipe is ignored (EC-001).
- `undo()` — cancels pending, clears timer.
- `commitNow()` — commits immediately (for navigate-away / pull-to-refresh).
- State exposed: `{ pendingBookingId, pendingLabel, isPending, error }`.
- Timer delay is a parameter (NFR-001) with default `UNDO_DELAY_MS = 3000`.
- Commit: calls `commitFn()`, then `onCommitted()` callback (for refresh). On error: sets error state, restores card (EC-002).
- Serialization (EC-005): awaits any in-flight commit before starting a new one.

### New: `UndoSnackbar` component (`src/components/UndoSnackbar.tsx`)

Pure presentation. Props: `message: string`, `onUndo: () => void`, `visible: boolean`, `error?: string`. Positioned fixed, `bottom-24` (≥ 6 rem above FAB). Rendered outside the scrollable list (NFR-002) — placed in `BookingsPage` return, not inside the list map.

### Modified: `BookingsPage` (`src/pages/BookingsPage.tsx`)

- Instantiates `usePendingAction` with `onCommitted = () => setRefreshKey(k => k+1)`.
- `swipeHandlers(b)` changes: instead of `await runAction(…); setRefreshKey(…)`, calls `startAction(b.id, actionName, b.performer_name, () => runAction(…))`.
- Passes `pendingBookingId` down so `SwipeableCard` can receive an `isPending` prop for opacity.
- Navigate-away: `useEffect` cleanup or React Router hook calls `commitNow()` (D-003).
- Pull-to-refresh: `onRefresh` calls `commitNow()` before refreshing (D-004).

### Modified: `SwipeableCard` (`src/components/SwipeableCard.tsx`)

- Adds optional `isPending?: boolean` prop. When true, applies `opacity-50` (independent of `busy`).

### Not modified
- `useSwipeAction` — gesture mechanics untouched (AC-009).
- `runAction` — API transport untouched (BP-003).

## Risks
| Risk | Mitigation |
|---|---|
| Timer cleanup on unmount could leak or double-fire | `useEffect` cleanup clears timer; test with unmount scenario |
| In-flight commit + new commit race (EC-005) | Serialize with a ref-held promise chain |
| Navigate-away detection unreliable | Use `useEffect` cleanup in the hook + beforeunload for tab close |

## Test strategy
- **Unit (hook):** `usePendingAction` tested with `renderHook`, fake timers, mocked commit function. Covers AC-001–006, EC-001–005.
- **Unit (component):** `UndoSnackbar` rendered in isolation; visibility, message, undo click, error display.
- **Integration:** `BookingsPage` rendered with mocked API; swipe → snackbar → timer → API call. Covers AC-007–009.
- **Regression:** Existing swipe tests must pass unchanged (AC-009). `vitest run`.
- **Fixed inputs:** Timer delay injected as parameter; tests use `vi.useFakeTimers()`.

## Traceability
| AC | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|
| AC-001 | T-001, T-003 | `shows snackbar on swipe, does not call API` | `vitest run` | Todo |
| AC-002 | T-001, T-003 | `commits after 3s timer` | `vitest run` | Todo |
| AC-003 | T-001, T-003 | `undo cancels pending action` | `vitest run` | Todo |
| AC-004 | T-001, T-004 | `pending card has opacity 0.5` | `vitest run` | Todo |
| AC-005 | T-001, T-003 | `second swipe commits first, starts new pending` | `vitest run` | Todo |
| AC-006 | T-001 | `only one pending action at a time` | `vitest run` | Todo |
| AC-007 | T-002, T-003 | `snackbar positioned above FAB` | `vitest run` | Todo |
| AC-008 | T-003 | `all five actions go through undo flow` | `vitest run` | Todo |
| AC-009 | T-003 | `existing swipe tests pass` | `vitest run` | Todo |

## Review checklist
- [x] Nothing missing from the spec
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test
