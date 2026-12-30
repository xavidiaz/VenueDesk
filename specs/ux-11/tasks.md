# Tasks: Auto-refresh booking list on focus

Plan: [plan.md](plan.md) · Statuses: Todo → Done (agent) → Verified (evidence) · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | `useRefreshOnFocus` hook created and unit-tested | AC-001, AC-002, AC-005, AC-006, EC-001–EC-005 | – | `npx vitest run src/hooks/useRefreshOnFocus.test.ts` | Verified | 7 tests pass |
| T-002 | BookingsPage integrates focus-refresh with no loading flash | AC-001, AC-003, AC-006, FR-003 | T-001 | `npx vitest run src/pages/BookingsPage.test.tsx` | Verified | 40 tests pass |
| T-003 | EventsList integrates focus-refresh | AC-004 | T-001 | `npx vitest run src/pages/EventsList.test.tsx` | Verified | 1 test pass |
| T-004 | Full verification pass | All ACs | T-001, T-002, T-003 | `npx vitest run` | Verified | 145 tests pass, audit PASS on all 6 ACs |

## Task details

### T-001 – Create `useRefreshOnFocus` hook with tests

- **Inputs:** spec.md (AC-001, AC-002, AC-005, AC-006, EC-001–EC-005, NFR-001, NFR-002), plan.md architecture section
- **Outcome:** New file `src/hooks/useRefreshOnFocus.ts` exporting `useRefreshOnFocus` and `DEBOUNCE_WINDOW_MS`. New file `src/hooks/useRefreshOnFocus.test.ts` with tests:
  - `refetches when tab becomes visible after debounce window` (AC-001)
  - `does not refetch when tab becomes visible within debounce window` (AC-002)
  - `does not refetch when tab becomes hidden` (no false positives)
  - `rapid tab switching fires at most one refetch` (EC-003)
  - `markFetchComplete resets debounce timer` (AC-006)
  - `cleans up visibilitychange listener on unmount` (AC-005)
  - `does not call onRefresh when enabled is false`
- **Covers:** AC-001, AC-002, AC-005, AC-006, EC-001–EC-004, NFR-001, NFR-002
- **Out of bounds:** Page components, fetch logic, pull-to-refresh hook
- **Verify:** `npx vitest run src/hooks/useRefreshOnFocus.test.ts`

### T-002 – Integrate `useRefreshOnFocus` into BookingsPage

- **Inputs:** `src/pages/BookingsPage.tsx`, T-001 hook, spec.md (AC-001, AC-003, AC-006, FR-003), decisions.md (D-UX11-002: no undo commit on focus-refetch)
- **Outcome:** BookingsPage calls `useRefreshOnFocus`; `markFetchComplete()` called in fetch `.finally()`; focus-triggered refetch does NOT clear the booking list or show loading skeleton (AC-003); does NOT commit pending undo actions (D-UX11-002). Page-level test in `src/pages/BookingsPage.test.tsx`:
  - `keeps existing bookings visible during focus refetch` (AC-003)
  - `focus refetch does not commit pending undo` (D-UX11-002)
  - `pull-to-refresh resets debounce so focus does not double-fetch` (AC-006)
- **Covers:** AC-001, AC-003, AC-006, FR-003
- **Out of bounds:** EventsList, hook internals, unrelated BookingsPage behavior
- **Verify:** `npx vitest run src/pages/BookingsPage.test.tsx`

### T-003 – Integrate `useRefreshOnFocus` into EventsList

- **Inputs:** `src/pages/EventsList.tsx`, T-001 hook, spec.md (AC-004)
- **Outcome:** EventsList adds `refreshKey` state; calls `useRefreshOnFocus`; `markFetchComplete()` called after fetch. Test in `src/pages/EventsList.test.tsx`:
  - `refetches events when tab becomes visible after debounce window` (AC-004)
- **Covers:** AC-004
- **Out of bounds:** BookingsPage, hook internals
- **Verify:** `npx vitest run src/pages/EventsList.test.tsx`

### T-004 – Full verification pass

- **Inputs:** All previous tasks completed
- **Outcome:** Full test suite green; manual check that no unrelated tests broke
- **Covers:** All ACs (regression)
- **Out of bounds:** New code
- **Verify:** `npx vitest run`
