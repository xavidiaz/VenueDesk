# UX-6: Empty states with CTAs

- **Module:** Common
- **Priority:** Low
- **Issue:** [#19](https://github.com/xavidiaz/VenueDesk/issues/19)

## Story

**As a** user seeing an empty list,
**I want** a call-to-action button to create the first item,
**so that** I'm not stranded on an empty page.

## Acceptance criteria

1. BookingsList empty state includes a "+ New Booking" button linking to `/bookings/new`.
2. EventsList empty state includes a "+ New Event" button linking to `/events/new`.
3. EventDetail programme section empty state includes "+ Add programme item" (once EV-3 is implemented).
4. EventDetail attendees section empty state includes "+ Add attendee" (once EV-1 is implemented).
5. The `Empty` component in `ui.tsx` accepts an optional `action` prop (label + onClick or href).

## Affected files

- `src/components/ui.tsx` (extend `Empty` component)
- All list pages
