# EV-6: Edit event

- **Module:** Events (`events`)
- **Spec:** [SPEC.md §5.2](../SPEC.md#event-events_event)
- **Priority:** Medium
- **Issue:** [#14](https://github.com/xavidiaz/VenueDesk/issues/14)

## Story

**As a** manager,
**I want** to edit an event's details (name, category, dates, notes),
**so that** I can update information without cancelling and re-creating.

## Acceptance criteria

1. The Event Detail page shows an "Edit" button when the event is in state `draft` or `announced` (not `done` or `cancelled` — per the immutability guard).
2. Clicking "Edit" shows the event fields in an editable form, pre-filled with current values.
3. Submitting calls `update("events_event", id, { ...changed fields })`.
4. On success, the detail view refreshes with updated values.
5. On error (e.g. `ends_after_start`), the server error is shown.
6. A "Cancel" button returns to the read-only detail view without saving.

## Affected screens

- `/events/:id` (EventDetail.tsx)

## Role required

`events.manager`
