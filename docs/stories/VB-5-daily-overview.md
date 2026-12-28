# VB-5: Daily booking overview

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.5–§4.6](../SPEC.md#45-ui-filters)
- **Priority:** High

## Story

**As a** booker opening VenueDesk,
**I want** to see today's schedule at a glance — what's confirmed, what's been played, and what requests still need my attention,
**so that** I can plan the day without scrolling through the full booking list.

## Acceptance criteria

1. The Bookings List defaults to the "Today" filter tab when navigated to from the Home dashboard.
2. Under the "Today" filter, bookings are grouped by stage and sorted by `start_minute asc`.
3. Each booking card shows: performer name, stage name, time range (HH:MM–HH:MM), and state badge (requested / confirmed / played / cancelled).
4. A count badge on the "Requested" filter tab shows the number of bookings in state `requested` with `day = today`, so the booker sees how many need attention.
5. The Home dashboard's "Upcoming bookings" section shows today's non-cancelled bookings ordered by `day asc, start_minute asc` (existing behaviour per §3.4).

## Affected screens

- `/bookings` (BookingsList.tsx) — Today filter, stage grouping, request count badge
- `/` (Home.tsx) — existing upcoming bookings section (no change expected)

## Notes

This story enhances the existing Today filter with stage grouping and a request-count indicator. It does not add a new screen. The data is already fetched via `list("venue_bookings_booking")` with a `day = today` filter.
