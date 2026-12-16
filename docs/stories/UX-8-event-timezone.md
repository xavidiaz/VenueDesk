# UX-8: UTC timezone fix for event timestamps

- **Module:** Events (`events`)
- **Priority:** Medium
- **Issue:** [#21](https://github.com/xavidiaz/VenueDesk/issues/21)

## Story

**As a** manager creating an event,
**I want** the start and end times to reflect my local timezone,
**so that** the event shows the correct time for the venue.

## Acceptance criteria

1. EventNew assembles `starts_at` and `ends_at` without hardcoding the `Z` (UTC) suffix.
2. Timestamps are sent as local time or with the correct timezone offset.
3. Event times display correctly on EventsList, EventDetail, and Home.
4. Consistency: use the same date utility (`today()` from `utils/time.ts`) as BookingNew instead of `new Date().toISOString().slice(0, 10)`.

## Affected screens

- `/events/new` (EventNew.tsx)

## Notes

Currently, EventNew appends `Z` to timestamps (`${date}T${time}:00Z`), making all events UTC regardless of the user's timezone. It also uses `new Date().toISOString().slice(0, 10)` for the default date instead of the `today()` utility used by BookingNew.
