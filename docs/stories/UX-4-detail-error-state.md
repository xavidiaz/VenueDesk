# UX-4: Error state on detail pages (404 / load failure)

- **Module:** Common
- **Priority:** Medium
- **Issue:** [#17](https://github.com/xavidiaz/VenueDesk/issues/17)

## Story

**As a** user navigating to a booking or event that doesn't exist,
**I want** to see a "Not found" message instead of an infinite spinner,
**so that** I know the record doesn't exist.

## Acceptance criteria

1. When `get()` returns a 404 or any error on BookingDetail or EventDetail, the spinner is replaced with an error message.
2. The error message includes a "Back" link to the list page.
3. If the error is a 404: "Booking not found." If another error: show the server message.

## Affected screens

- `/bookings/:id` (BookingDetail.tsx)
- `/events/:id` (EventDetail.tsx)
