# VB-9: Search and filter booking history

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §3.1](../SPEC.md#31-api-surface), [§4.6](../SPEC.md#46-screens)
- **Priority:** Low

## Story

**As a** booker,
**I want** to search and filter past bookings by performer name, stage, date range, or state,
**so that** I can look up booking history (e.g. "Did DJ Shadow play last week?").

## Acceptance criteria

1. The Bookings List provides a text search field that filters bookings whose `performer_name` contains the search term (case-insensitive match via the `contains` filter operator).
2. A stage dropdown filter narrows results to a single stage (using `stage_id eq` filter). The existing stage dropdown is reused.
3. A date range filter allows selecting a start date and end date, filtering bookings where `day >= start` and `day <= end`.
4. The existing filter tabs (All, Today, Coming up, Requested, Confirmed) continue to work and can be combined with the text search, stage dropdown, and date range filters.
5. Results are ordered by `day desc, start_minute desc` when no filter tab overrides the order, so the most recent bookings appear first.
6. When no bookings match the applied filters, an empty state message is shown.
7. All filtering uses `list("venue_bookings_booking", { filter, order })` — no new API endpoints are needed.

## Affected screens

- `/bookings` (BookingsList.tsx) — text search, date range filter, combined filtering

## Notes

The OBOP `list` command supports `filter` with `contains`, `eq`, `gte`, `lte` operators (§3.1), so all filtering is done via existing API capabilities. The stage dropdown filter already exists; this story adds the text search and date range filters alongside it.
