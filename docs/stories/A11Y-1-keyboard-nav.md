# A11Y-1: Keyboard-navigable list rows

- **Module:** Common
- **Priority:** Medium
- **Issue:** [#9](https://github.com/xavidiaz/VenueDesk/issues/9)

## Story

**As a** keyboard user,
**I want** to navigate and activate list items with the keyboard,
**so that** I can use the app without a mouse.

## Acceptance criteria

1. Clickable list rows (bookings, events, home cards) are rendered as `<a>` or `<button>` elements instead of `<div onClick>`.
2. Rows are focusable with Tab and activatable with Enter.
3. Focus styles are visible (outline or ring).

## Affected pages

- Home.tsx (booking + event cards)
- BookingsList.tsx (booking rows)
- EventsList.tsx (event rows)

## Notes

Currently all interactive list rows use `<div onClick={...}>` which is not keyboard-focusable and not announced as interactive by screen readers. Using React Router's `<Link>` for navigation rows is the simplest fix.
