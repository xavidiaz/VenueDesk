> **⚠️ Superseded by [VB-14](VB-14-auto-played-no-show.md)** (2026-12-30): Auto-played replaces manual "Mark played" — confirmed bookings past their end time automatically display as "Played" in the UI without any user action. The `mark_played` quick-action is no longer surfaced in VenueDesk.

# VB-7: Day-of check-off

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.3](../SPEC.md#43-state-flow-booking)
- **Priority:** Medium

## Story

**As a** booker during a live event day,
**I want** to quickly mark bookings as played as each act finishes, without navigating into each booking's detail page,
**so that** I can stay on top of the schedule with minimal taps.

## Acceptance criteria

1. The "Today" filter on the Bookings List shows a "Mark played" quick-action button on each card whose state is `confirmed`.
2. Tapping "Mark played" shows the confirm dialog "Mark this booking as played?" per §4.3.
3. On confirmation, calls `runAction("venue_bookings_booking", "mark_played", id)`.
4. On success, the card's state badge updates to `played` and the quick-action button disappears.
5. On error, the server error message is displayed inline on the card.
6. Bookings in states other than `confirmed` (requested, played, cancelled) do not show the quick-action button.

## Affected screens

- `/bookings` (BookingsList.tsx) — Today filter, inline quick-action on confirmed booking cards

## Notes

This avoids the detail-page round-trip for the most common day-of action. The `mark_played` action and confirm dialog are already specified in §4.3; this story surfaces them at the list level for the Today view only.
