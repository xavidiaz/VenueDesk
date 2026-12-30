# VB-6: Review and confirm a booking request

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.3](../SPEC.md#43-state-flow-booking)
- **Priority:** High

## Story

**As a** booker,
**I want** to review a new booking request, check for time/stage conflicts, and confirm or cancel it,
**so that** I can manage the schedule without double-bookings slipping through.

## Acceptance criteria

1. The "Requested" filter tab on the Bookings List shows only bookings in state `requested`, ordered by `day asc, start_minute asc`.
2. Selecting a requested booking opens its detail view, showing all booking fields (performer name, contact, stage, date, time range, notes) and the state badge.
3. The detail view for a `requested` booking shows a primary "Confirm" button and a danger "Cancel" button, per §4.3.
4. If other non-cancelled bookings overlap the same `(stage_id, day)` time range, an inline warning is shown on the detail view: "Overlaps with [performer_name] at [HH:MM–HH:MM]". This is a client-side hint; the server `no_double_booking` rule remains authoritative.
5. Clicking "Confirm" calls `runAction("venue_bookings_booking", "confirm", id)`. On success the state badge updates to `confirmed`.
6. ~~Clicking "Cancel" shows the confirm dialog~~ **Updated:** Cancel actions go through the 3-second undo snackbar (VB-15, D-004) instead of a confirm dialog. The undo snackbar provides a safer UX — the user can reverse the action within 3 seconds. Calls `runAction("venue_bookings_booking", "cancel_requested", id)`. On commit the state badge updates to `cancelled`.
7. On action error, the server error message is displayed to the booker.

## Affected screens

- `/bookings` (BookingsList.tsx) — Requested filter tab
- `/bookings/:id` (BookingDetail.tsx) — overlap warning, confirm/cancel actions

## Notes

The confirm and cancel actions already exist on the detail page (§4.3). The new element is the overlap warning, which requires comparing the booking's time range against other bookings on the same stage and day. This is a client-side check using already-fetched data; the server enforces the rule on create/update.
