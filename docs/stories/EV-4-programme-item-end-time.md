# EV-4: Display programme item end time

- **Issue:** [#4](https://github.com/xavidiaz/VenueDesk/issues/4)
- **Model:** `events_programme_item`
- **Spec:** [SPEC.md §5.7](../SPEC.md#event-detail)
- **Priority:** Low

## Story

**As a** user viewing an event's programme,
**I want** to see both the start and end time of each programme item,
**so that** I know how long each session lasts.

## Acceptance criteria

1. Each programme item row on the Event Detail page shows start and end time (e.g. "14:00–15:30") instead of only the start time.
2. The format matches the existing datetime display conventions (`formatDatetime` from `utils/time.ts`).

## Affected screens

- `/events/:id` (EventDetail.tsx)

## Notes

The `ends_at` field is already fetched and typed in the frontend (`ProgrammeItem.ends_at`). This story only adds its display.
