# UX-9: Pagination on list pages

- **Module:** Common
- **Priority:** Low
- **Issue:** [#22](https://github.com/xavidiaz/VenueDesk/issues/22)

## Story

**As a** user with many bookings or events,
**I want** list pages to load records in pages,
**so that** the page stays fast and usable.

## Acceptance criteria

1. BookingsList and EventsList pass a `limit` (e.g. 50) to the `list` API call.
2. If more records exist, a "Load more" button or pagination controls appear at the bottom.
3. EventDetail programme and attendee lists also use a reasonable limit.
4. The current filter and sort order are preserved across pages.

## Affected pages

- BookingsList.tsx
- EventsList.tsx
- EventDetail.tsx (programme + attendee sections)

## Notes

Currently, all list pages fetch all records with no `limit`. With large datasets this could cause slow loads and high memory usage. The OBOP `list` command supports `limit` and `after` (cursor) for pagination.
