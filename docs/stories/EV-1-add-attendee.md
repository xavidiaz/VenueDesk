# EV-1: Add attendee form

- **Module:** Events (`events`)
- **Issue:** [#7](https://github.com/xavidiaz/VenueDesk/issues/7)
- **Spec:** [SPEC.md §5.2](../SPEC.md#attendee-events_attendee) and [§5.7](../SPEC.md#event-detail)
- **Priority:** High — there is currently no way to add attendees from the frontend

## Story

**As an** event manager viewing an event,
**I want** to add attendees to the attendee list,
**so that** I can build the guest list and track expected arrivals.

## Acceptance criteria

1. The Event Detail page (`/events/:id`) shows an "Add attendee" button (visible only when the event is not `done` or `cancelled`).
2. The button opens an inline form or a modal with fields: Name (required), Email, Phone, Party size (required, default 1, min 1), Note.
3. Submitting calls `create("events_attendee", { event_id, name, email, phone, party_size, note })`.
4. On success, the attendee list refreshes and the new attendee appears with state `expected`.
5. On error (e.g. `party_size_positive` validation), the server error is shown.
6. The `expected_people` count on the event card updates after adding an attendee (it is a computed field — a re-fetch of the event updates it).

## Affected screens

- `/events/:id` (EventDetail.tsx)

## Role required

`events.manager` (write access to `events_attendee`).

## Notes

The Door screen (`/door`) is for check-in only — adding attendees happens on the Event Detail page. Walk-in support at the door is a separate future story.
