# VB-2: Client-side validation hint for `no_double_booking`

- **Module:** Venue Bookings (`venue_bookings`)
- **Spec:** [SPEC.md §4.4](../SPEC.md#44-validation-rules)
- **Issue:** [#3](https://github.com/xavidiaz/VenueDesk/issues/3)
- **Priority:** Low

## Story

**As a** booker creating a booking,
**I want** to see a warning if the stage is already booked at the chosen time,
**so that** I can pick another time or stage without a round-trip error.

## Acceptance criteria

1. After the user selects a stage, date, start and end time, the form checks existing bookings for that stage and day.
2. If an overlap with a non-cancelled booking is detected, an inline warning is shown: "This stage is already booked at that time."
3. The check calls `list("venue_bookings_booking", { filter: [stage_id, day, state ≠ cancelled] })` and compares time ranges client-side.
4. The warning does not block submission — the server is the authority.

## Affected screens

- `/bookings/new` (BookingNew.tsx)

## Notes

The server rule `no_double_booking` prevents overlapping bookings on the same `(stage_id, day)` time range. This story adds a pre-submit check using existing bookings fetched from the API. The check is best-effort — another user could book the slot between the check and the submit.
