# UX-3: API error handling on data fetches

- **Module:** Common
- **Priority:** High
- **Issue:** [#15](https://github.com/xavidiaz/VenueDesk/issues/15)

## Story

**As a** user,
**I want** to see an error message when data fails to load,
**so that** I know the problem is a network or server issue — not an empty dataset.

## Acceptance criteria

1. Every `useEffect` data fetch has a `.catch()` handler that sets an error state.
2. When a fetch fails, the page shows an error message (e.g. "Failed to load bookings") with a "Retry" button, instead of showing a false empty state.
3. The error message distinguishes between network errors ("Could not reach the server") and server errors (show the server's error message).
4. A shared `useApi` hook or error component can be used across pages to avoid duplicating error handling.

## Affected pages

All pages with `useEffect` data fetches:
- Home.tsx (bookings + events)
- BookingsList.tsx (stages + bookings)
- BookingNew.tsx (stages)
- BookingDetail.tsx (booking + stage)
- EventsList.tsx (events)
- EventNew.tsx (categories)
- EventDetail.tsx (event + programme + attendees + spaces)
- Door.tsx (events + attendees)

## Notes

Currently, all initial data fetches use `.then()` with no `.catch()`. Errors are silently swallowed — the user sees empty lists or an infinite spinner on detail pages.
