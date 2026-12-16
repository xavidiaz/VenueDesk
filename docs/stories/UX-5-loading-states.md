# UX-5: Loading states (spinners / skeletons)

- **Module:** Common
- **Priority:** Medium
- **Issue:** [#18](https://github.com/xavidiaz/VenueDesk/issues/18)

## Story

**As a** user,
**I want** to see a loading indicator while data is being fetched,
**so that** I know the app is working and not empty.

## Acceptance criteria

1. List pages (BookingsList, EventsList) show a spinner or skeleton while the initial data fetch is in progress.
2. The empty state ("No bookings match this filter") is shown only after the fetch completes with zero results — not while loading.
3. The Home page shows a spinner for each section while its data loads.
4. A shared `<Spinner>` component is added to `src/components/ui.tsx`.

## Affected pages

- Home.tsx
- BookingsList.tsx
- EventsList.tsx
- EventDetail.tsx (programme and attendee sections)
- Door.tsx (attendee list)

## Notes

Currently, pages render with empty arrays immediately. Users see the empty state ("No bookings…") for a moment before data arrives — a "false empty flash."
