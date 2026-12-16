# UX-7: Empty-select guards on create forms

- **Module:** Common
- **Priority:** Low
- **Issue:** [#20](https://github.com/xavidiaz/VenueDesk/issues/20)

## Story

**As a** user trying to create a booking or event,
**I want** to see a clear message when no stages or categories are available,
**so that** I understand why I can't create a record.

## Acceptance criteria

1. BookingNew: if no active stages exist, the form is replaced with a message: "No active stages. Ask a manager to create one." with a back link.
2. EventNew: if no active categories exist, the form is replaced with a message: "No active categories. Ask a manager to create one." with a back link.
3. The check runs after the stage/category fetch completes (not while loading).

## Affected screens

- `/bookings/new` (BookingNew.tsx)
- `/events/new` (EventNew.tsx)
