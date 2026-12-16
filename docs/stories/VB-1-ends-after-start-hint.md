# VB-1: Client-side validation hint for `ends_after_start`

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.4](../SPEC.md#44-validation-rules)
- **Issue:** [#2](https://github.com/xavidiaz/VenueDesk/issues/2)
- **Priority:** Low

## Story

**As a** booker creating or editing a booking,
**I want** the form to warn me when the end time is before the start time,
**so that** I can fix it before submitting instead of getting a server error.

## Acceptance criteria

1. When `end_minute <= start_minute`, the end time field shows an inline error: "End time must be after start time."
2. The submit button is disabled while the validation fails.
3. The hint appears on change, not only on submit.
4. Server-side validation remains the authority — the client hint is advisory.

## Affected screens

- `/bookings/new` (BookingNew.tsx)

## Notes

The server rule `ends_after_start` already enforces `end_minute > start_minute` and returns an error message. This story adds a client-side hint for faster feedback.
