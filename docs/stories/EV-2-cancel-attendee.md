# EV-2: Cancel attendee action

- **Module:** Events (`events`)
- **Issue:** [#6](https://github.com/xavidiaz/VenueDesk/issues/6)
- **Spec:** [SPEC.md §5.4](../SPEC.md#54-state-flow-attendee)
- **Priority:** High — the `cancel` action exists in the backend but is never called from the frontend

## Story

**As an** event manager,
**I want** to cancel an attendee entry,
**so that** they are removed from the expected count without deleting the record.

## Acceptance criteria

1. Each attendee row in state `expected` on the Event Detail page shows a cancel button (danger style).
2. Clicking it shows a confirmation dialog: "Cancel this attendee entry?"
3. On confirm, calls `runAction("events_attendee", "cancel", attendeeId)`.
4. On success, the attendee's state badge updates to `cancelled` (neutral tone) and the cancel/check-in buttons disappear.
5. The `expected_people` count on the event card updates (re-fetch the event).
6. Cancelled attendees remain visible in the list but are clearly distinguished (neutral badge, no action buttons).

## Affected screens

- `/events/:id` (EventDetail.tsx)

## Role required

`events.manager` (the `cancel` action requires this group, not `events.door`).

## Notes

Door staff (`events.door`) cannot cancel attendees — they can only check in. This is intentional per the package definition.
