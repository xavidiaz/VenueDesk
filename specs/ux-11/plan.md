# Plan: Auto-refresh booking list on focus

Status: Approved 2026-12-30
Spec: [spec.md](spec.md) · Approved by (developers): — · Date: 2026-12-30

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-30 | Draft | Initial plan |

## Summary

A new `useRefreshOnFocus` hook listens for `document.visibilitychange` and calls a
caller-supplied refresh callback when the tab becomes visible, provided the debounce window
(5 s) has elapsed since the last fetch completion. Both BookingsPage and EventsList integrate
the hook. The hook does not own fetch logic — it only decides *whether* to call back; each
page decides *how* to refetch (BookingsPage increments `refreshKey`; EventsList re-runs its
fetch). Pull-to-refresh resets the debounce timer via a shared `markFetchComplete` callback
so the two mechanisms cooperate without double-fetching.

## Technical context

- Stack: React 19 + TypeScript, Vite, Vitest + React Testing Library
- Pages: `src/pages/BookingsPage.tsx` (search-based fetch, `refreshKey` pattern),
  `src/pages/EventsList.tsx` (simple `list()` in useEffect)
- Existing hooks: `src/hooks/usePullToRefresh.ts` (touch gesture only, no visibility logic)
- No state management library; local `useState`/`useEffect`

## Architecture and boundaries

### New file: `src/hooks/useRefreshOnFocus.ts`

Exports:
```ts
interface UseRefreshOnFocusOptions {
  /** Called when a focus-refetch should fire. */
  onRefresh: () => void;
  /** Whether the hook is active (default true). Allows pages to disable during mount. */
  enabled?: boolean;
}

interface UseRefreshOnFocusResult {
  /** Call after any fetch completes (initial, filter-change, pull-to-refresh, focus)
      to reset the debounce timer. */
  markFetchComplete: () => void;
}
```

Internal state: a `lastFetchTime` ref (timestamp). On `visibilitychange` → visible, if
`Date.now() - lastFetchTime >= DEBOUNCE_WINDOW_MS`, call `onRefresh()`.

### Constant: `DEBOUNCE_WINDOW_MS = 5000`

Named export from the hook file (NFR-002, D-UX11-001).

### Integration — BookingsPage

- Call `useRefreshOnFocus({ onRefresh: () => setRefreshKey(k => k + 1) })`.
- Call `markFetchComplete()` in the `.finally()` of the existing fetch useEffect.
- Pull-to-refresh already bumps `refreshKey` → fetch fires → `markFetchComplete` resets timer.
- Focus-refetch does NOT commit pending undo actions (D-UX11-002, OQ-2).

### Integration — EventsList

- Add a `refreshKey` state (same pattern as BookingsPage) so the fetch useEffect can be
  re-triggered by the hook.
- Call `useRefreshOnFocus({ onRefresh: () => setRefreshKey(k => k + 1) })`.
- Call `markFetchComplete()` after fetch completes.

### What does NOT change

- `usePullToRefresh` — unchanged; it already calls the page's refresh callback.
- Fetch logic, filters, loading/error states — unchanged beyond calling `markFetchComplete`.
- No loading skeleton shown during focus-refetch because the existing data stays in state;
  `setLoading(true)` is only called on filter changes / initial load, not on `refreshKey`
  bumps alone. BookingsPage currently calls `setBookings([])` and `setLoading(true)` at the
  top of its fetch effect — this needs adjustment so a refreshKey-only change skips the
  loading state (AC-003). A `useRef` tracking whether the change is a focus-refetch, or a
  check on whether bookings are already populated, will gate the skeleton.

## Risks

| Risk | Mitigation |
|---|---|
| BookingsPage fetch effect clears bookings on every trigger including refreshKey bump, causing a flash | Gate `setBookings([])`/`setLoading(true)` on whether this is an initial/filter-change fetch vs. a refresh; test AC-003 explicitly |
| Stale closure in visibility listener captures old `onRefresh` | Use a ref for the callback inside the hook |
| Timer-based tests are flaky | Use `vi.useFakeTimers()` and `vi.advanceTimersByTime()` |

## Test strategy

- **Unit (hook):** `src/hooks/useRefreshOnFocus.test.ts` — test the hook in isolation with
  `renderHook`, fake timers, and a mock `onRefresh`. Covers AC-001, AC-002, AC-005, AC-006,
  EC-001 through EC-004.
- **Integration (pages):** `src/pages/BookingsPage.test.tsx` and `src/pages/EventsList.test.tsx`
  — render page, mock API, fire `visibilitychange`, assert fetch count and DOM. Covers AC-003,
  AC-004.
- **Regression:** Existing test suites must stay green (pull-to-refresh, pending actions).

## Traceability

| AC | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|
| AC-001 | T-001, T-002 | `refetches when debounce window elapsed` | `vitest` | Todo |
| AC-002 | T-001 | `does not refetch within debounce window` | `vitest` | Todo |
| AC-003 | T-002 | `keeps existing items visible during focus refetch` | `vitest` | Todo |
| AC-004 | T-003 | `EventsList refetches on focus` | `vitest` | Todo |
| AC-005 | T-001 | `cleans up listener on unmount` | `vitest` | Todo |
| AC-006 | T-001, T-002 | `pull-to-refresh resets debounce timer` | `vitest` | Todo |

## Review checklist

- [x] Nothing missing from the spec
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test
