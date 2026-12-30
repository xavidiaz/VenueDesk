# VB-8: Handle booking changes

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.2–§4.3](../SPEC.md#booking-venue_bookings_booking)
- **Priority:** Medium

## Story

**As a** booker,
**I want** to edit a booking's time, stage, or details when a performer requests a change, or cancel it entirely,
**so that** the schedule reflects reality without requiring a delete-and-recreate.

## Acceptance criteria

1. The "Edit" button is available on the detail view for bookings in state `requested` or `confirmed`, per §4.3 immutability guard.
2. Editing a `confirmed` booking does not change its state — it remains `confirmed` after a successful update.
3. Editing a `requested` booking does not change its state — it remains `requested` after a successful update.
4. If the booker changes `stage_id`, `day`, `start_minute`, or `end_minute` to values that would overlap an existing non-cancelled booking, the server returns the `no_double_booking` error, which is displayed on the form.
5. The `ends_after_start` client-side hint (VB-1) applies during edit, showing the inline error when `end_minute <= start_minute`.
6. ~~Cancelling uses confirm dialog~~ **Updated:** Cancel actions go through the 3-second undo snackbar (VB-15, D-004) instead of a confirm dialog. `cancel_confirmed` for confirmed bookings, `cancel_requested` for requested bookings. The undo snackbar allows reversal within 3 seconds.

## Affected screens

- `/bookings/:id` (BookingDetail.tsx) — edit form, cancel actions

## Notes

This story covers the change/cancel workflow building on VB-4 (edit form) and the state actions in §4.3. The key constraint is the immutability guard: `played` and `cancelled` bookings cannot be edited or cancelled. All validation is server-authoritative; client-side hints are advisory.
