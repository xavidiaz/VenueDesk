# Spec: Auto-refresh booking list on focus

Status: Approved 2026-12-30
Owner (intent): product owner · Last updated: 2026-12-30
Related: [decisions](decisions.md)

## Problem

A booker switching between VenueDesk and the back office (or another browser tab) has to
manually pull-to-refresh to see the latest data. The booking list should refresh automatically
when the user returns to the app.

## Scope

| | |
|---|---|
| **In scope** | Background refetch of list data when the browser tab regains visibility; debounce to avoid duplicate requests on rapid tab-switching |
| **Out of scope** | Interval/polling refresh; WebSocket push; refetch of detail/edit panels; migration to TanStack Query; refetch while the tab is already visible |
| **Actors** | Booker (browser user) |
| **Inputs** | Browser visibility change event |
| **Outputs** | Updated list displayed with current data; no visible loading flash |
| **Assumptions** | The existing `refreshKey` pattern (BookingsPage) and `useEffect` fetch (EventsList) remain the refresh mechanism; the `document.visibilitychange` event is the trigger |

## Glossary

| Term | Definition |
|---|---|
| Focus | The browser tab transitions from hidden to visible (`document.visibilityState` becomes `"visible"` after a `visibilitychange` event) |
| Debounce window | Minimum elapsed time since the last fetch completed before a focus event may trigger a new fetch |
| Background refetch | A fetch that replaces the list data without showing a loading skeleton or spinner (unless the list is empty) |

## Existing behavior to preserve

- **BP-001** BookingsPage fetches via `search()` with the current filter tab, stage filter, and search text. A refetch is triggered by incrementing `refreshKey` (state variable), which is a dependency of the fetch `useEffect`.
- **BP-002** EventsList fetches via `list()` keyed on the active filter tab index.
- **BP-003** `usePullToRefresh` triggers a manual refresh by bumping `refreshKey` (bookings) or re-running the fetch (events). Pull-to-refresh must continue to work alongside focus-refresh.
- **BP-004** BookingsPage commits pending undo actions before refreshing (D-004 in bookings-page decisions).

## Functional requirements

- **FR-001** WHEN the browser tab regains visibility, THE SYSTEM SHALL refetch the current list using the active filters.
- **FR-002** THE SYSTEM SHALL debounce focus-triggered refetches: if a fetch (of any origin) completed less than a configurable number of seconds ago, the focus event SHALL NOT trigger a new fetch.
- **FR-003** THE SYSTEM SHALL perform the focus-triggered refetch in the background: the existing list items remain visible during the fetch. A loading skeleton or spinner SHALL only appear if the list was empty before the refetch.
- **FR-004** THE SYSTEM SHALL apply focus-refresh to both BookingsPage and EventsList.
- **FR-005** THE SYSTEM SHALL NOT add interval-based polling or WebSocket push.

## Edge cases

- **EC-001** Tab regains visibility within the debounce window → no refetch fires.
- **EC-002** Tab regains visibility after the debounce window → refetch fires.
- **EC-003** Rapid tab-switching (hidden→visible→hidden→visible within the debounce window) → at most one refetch fires.
- **EC-004** Pull-to-refresh and focus-refresh overlap: a pull-to-refresh resets the debounce timer, so an immediately following focus event does not double-fetch.
- **EC-005** Component unmounts while a focus-triggered fetch is in flight → no state update on the unmounted component (standard React cleanup).
- **EC-006** The list is empty (e.g. filter matches nothing) and a focus-refetch returns results → results appear; a skeleton/spinner is acceptable during this fetch.

## Non-functional requirements

- **NFR-001** The focus listener must be cleaned up on component unmount (no leaked event listeners on `document`).
- **NFR-002** The debounce window must be a named constant so it can be changed without editing logic.

## Acceptance criteria (EARS)

- **AC-001** (event) WHEN the browser tab transitions from hidden to visible AND the debounce window has elapsed since the last fetch completion, THE SYSTEM SHALL refetch the current list using the active filters.
- **AC-002** (event) WHEN the browser tab transitions from hidden to visible AND the debounce window has NOT elapsed since the last fetch completion, THE SYSTEM SHALL NOT trigger a refetch.
- **AC-003** (state) WHILE a focus-triggered refetch is in progress, THE SYSTEM SHALL keep the existing list items visible (no loading skeleton or spinner), UNLESS the list was empty before the refetch.
- **AC-004** (ubiquitous) THE SYSTEM SHALL apply focus-triggered refetch to both the BookingsPage and EventsList pages.
- **AC-005** (ubiquitous) THE SYSTEM SHALL clean up the visibility-change event listener when the component unmounts.
- **AC-006** (event) WHEN a pull-to-refresh completes, THE SYSTEM SHALL reset the debounce timer so that an immediately following focus event does not double-fetch.

## Test outline

| AC | Setup | Action | Expected observable result |
|---|---|---|---|
| AC-001 | Render list; wait for initial fetch; advance time past debounce window | Fire `visibilitychange` with `visibilityState = "visible"` | Fetch called again with same filters |
| AC-002 | Render list; fetch just completed (within debounce window) | Fire `visibilitychange` with `visibilityState = "visible"` | No new fetch |
| AC-003 | Render list with data; trigger focus-refetch | Observe DOM during fetch | Existing list items remain; no skeleton |
| AC-004 | Render EventsList; advance past debounce window | Fire `visibilitychange` | Fetch called |
| AC-005 | Render list; unmount component | Check document event listeners | No `visibilitychange` listener remains |
| AC-006 | Pull-to-refresh completes | Immediately fire `visibilitychange` | No new fetch (debounce timer was reset) |

## Resolved questions

- **OQ-1** Debounce window: **5 seconds**. — decided 2026-12-30
- **OQ-2** Focus-refetch does **not** commit pending undo actions. Only manual pull-to-refresh commits (D-004). The user may switch tabs mid-undo and expect the timer to still be running when they return. — decided 2026-12-30
