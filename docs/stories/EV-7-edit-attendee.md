# EV-7: Edit attendee

- **Module:** Events (`events`)
- **Spec:** [SPEC.md §5.2](../SPEC.md#attendee-events_attendee)
- **Priority:** Low
- **Issue:** [#16](https://github.com/xavidiaz/VenueDesk/issues/16)

## Story

**As a** manager,
**I want** to edit an attendee's details (name, email, phone, party size, note),
**so that** I can correct errors in the guest list.

## Acceptance criteria

1. Each attendee row on the Event Detail page has an "Edit" button (visible only for `expected` attendees on non-immutable events).
2. Clicking "Edit" shows the attendee fields in an inline form, pre-filled with current values.
3. Submitting calls `update("events_attendee", id, { ...changed fields })`.
4. On success, the row refreshes. If `party_size` changed, the `expected_people` count updates (re-fetch event).
5. On error (e.g. `party_size_positive`), the server error is shown.

## Affected screens

- `/events/:id` (EventDetail.tsx)

## Role required

`events.manager`
