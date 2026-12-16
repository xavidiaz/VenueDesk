# VB-4: Edit booking

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.2](../SPEC.md#booking-venue_bookings_booking)
- **Priority:** Medium
- **Issue:** [#11](https://github.com/xavidiaz/VenueDesk/issues/11)

## Story

**As a** booker,
**I want** to edit a booking's details (performer name, contact, time, stage, notes),
**so that** I can correct mistakes without cancelling and re-creating.

## Acceptance criteria

1. The Booking Detail page shows an "Edit" button when the booking is in state `requested` or `confirmed` (not `played` or `cancelled` — per the immutability guard).
2. Clicking "Edit" shows the booking fields in an editable form, pre-filled with current values.
3. Submitting calls `update("venue_bookings_booking", id, { ...changed fields })`.
4. On success, the detail view refreshes with updated values.
5. On error (e.g. `no_double_booking` if time/stage changed), the server error is shown.
6. A "Cancel" button returns to the read-only detail view without saving.

## Affected screens

- `/bookings/:id` (BookingDetail.tsx)

## Notes

The `update` function exists in `src/api/client.ts` but is currently unused by any page. The immutability guard is enforced server-side — the UI should also hide the Edit button for `played`/`cancelled` bookings.
