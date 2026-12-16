# EV-3: Add programme item form

- **Module:** Events (`events`)
- **Issue:** [#5](https://github.com/xavidiaz/VenueDesk/issues/5)
- **Spec:** [SPEC.md §5.2](../SPEC.md#programme-item-events_programme_item) and [§5.7](../SPEC.md#event-detail)
- **Priority:** High — there is currently no way to add programme items from the frontend

## Story

**As an** event manager viewing an event,
**I want** to add items to the programme,
**so that** I can build the event schedule with presenters, spaces and times.

## Acceptance criteria

1. The Event Detail page (`/events/:id`) shows an "Add programme item" button in the programme section (visible only when the event is not `done` or `cancelled`).
2. The button opens an inline form or a modal with fields: Title (required), Presenter name (required), Space (select, active only, required), Start date+time (required), End date+time (required), Notes.
3. Submitting calls `create("events_programme_item", { event_id, title, presenter_name, space_id, starts_at, ends_at, notes })`.
4. On success, the programme list refreshes and the new item appears ordered by `starts_at asc`.
5. On error (e.g. `ends_after_start`, `no_double_booking` on the space), the server error is shown.
6. The start and end times of the programme item should default to the event's `starts_at` and `ends_at` if no value is entered.

## Affected screens

- `/events/:id` (EventDetail.tsx)

## Role required

`events.manager` (write access to `events_programme_item`).

## Notes

Programme items are children of the event (`children_of = "event_id"`) and follow the parent's immutability guard: items cannot be added to `done` or `cancelled` events. The space overlap rule (`no_double_booking`) is enforced server-side across all events, not just the current one.
