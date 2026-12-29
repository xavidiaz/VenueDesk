# Tasks: Undo snackbar (VB-15)

Plan: [plan.md](plan.md) · Statuses: Todo → Done (agent) → Verified (evidence) · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | `usePendingAction` hook with tests | FR-001–007, AC-001–006, EC-001–005, NFR-001 | – | `vitest run src/hooks/usePendingAction.test.ts` | Done | |
| T-002 | `UndoSnackbar` component with tests | FR-002, FR-008, AC-007, NFR-002 | – | `vitest run src/components/UndoSnackbar.test.tsx` | Done | |
| T-003 | BookingsPage wiring + integration tests | FR-001–009, AC-001–009, EC-001–004, BP-001–004 | T-001, T-002 | `vitest run src/pages/BookingsPage.test.tsx` | Done | |
| T-004 | SwipeableCard `isPending` prop | FR-003, AC-004 | – | `vitest run src/components/SwipeableCard.test.tsx` | Done | |
| T-005 | Full verification pass | All ACs | T-001–T-004 | `vitest run` | Todo | |

## Task details

### T-001 – `usePendingAction` hook
- **Inputs:** spec.md (FR-001–007, EC-001–005, NFR-001), decisions.md (D-001–004), brownfield-context.md (runAction signature, refresh pattern)
- **Outcome:** New file `src/hooks/usePendingAction.ts` exporting `usePendingAction(options)` hook + test file `src/hooks/usePendingAction.test.ts`
- **Covers:** AC-001 (defer API), AC-002 (timer commit), AC-003 (undo), AC-005 (immediate commit on second swipe), AC-006 (single pending), EC-001 (same card ignore), EC-002 (error handling), EC-003 (commitNow for navigate-away), EC-004 (commitNow for pull-to-refresh), EC-005 (serialize commits)
- **Out of bounds:** No UI rendering, no changes to existing files
- **Verify:** `vitest run src/hooks/usePendingAction.test.ts` — tests use fake timers, mock commit functions

### T-002 – `UndoSnackbar` component
- **Inputs:** spec.md (FR-002, FR-008, NFR-002), decisions.md (D-005 labels)
- **Outcome:** New file `src/components/UndoSnackbar.tsx` + test file `src/components/UndoSnackbar.test.tsx`
- **Covers:** AC-007 (positioned above FAB, bottom ≥ 6 rem)
- **Out of bounds:** No hook logic, no page wiring
- **Verify:** `vitest run src/components/UndoSnackbar.test.tsx` — renders message, undo button, error state, checks positioning class

### T-003 – BookingsPage wiring
- **Inputs:** spec.md (all FRs/ACs), brownfield-context.md (swipeHandlers, runAction, setRefreshKey, pull-to-refresh), T-001 hook API, T-002 component API
- **Outcome:** `BookingsPage.tsx` updated: swipe handlers route through `usePendingAction`, `UndoSnackbar` rendered, navigate-away commits, pull-to-refresh commits first, `isPending` passed to cards
- **Covers:** AC-001–009, EC-001–004, BP-001–004
- **Out of bounds:** No changes to `useSwipeAction` or `runAction`
- **Verify:** `vitest run src/pages/BookingsPage.test.tsx` — integration tests: swipe shows snackbar, timer commits, undo restores, second swipe commits first, all 5 actions covered, existing swipe tests pass

### T-004 – SwipeableCard `isPending` prop
- **Inputs:** spec.md (FR-003, AC-004), brownfield-context.md (existing busy opacity)
- **Outcome:** `SwipeableCard.tsx` accepts optional `isPending` prop; when true, applies `opacity-50` class (same visual as `busy` but independent trigger)
- **Covers:** AC-004
- **Out of bounds:** No hook changes
- **Verify:** `vitest run src/components/SwipeableCard.test.tsx` — test that `isPending` applies opacity class

### T-005 – Full verification pass
- **Inputs:** All previous tasks done
- **Outcome:** Full test suite green, manual check that no spec gaps remain
- **Covers:** All ACs
- **Out of bounds:** No new code
- **Verify:** `vitest run` (full suite)
