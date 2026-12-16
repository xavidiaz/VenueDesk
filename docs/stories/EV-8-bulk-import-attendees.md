# EV-8: Bulk import attendees from CSV

- **Module:** Events (`events`)
- **Model:** `events_attendee`
- **Spec:** [OBOP MODULES.md §2](https://github.com/xavidiaz/obop/blob/main/docs/MODULES.md) — `bulk_create` command
- **Priority:** Medium
- **Issue:** [#23](https://github.com/xavidiaz/VenueDesk/issues/23)

## Story

**As an** event manager with a guest list in a spreadsheet,
**I want** to import attendees from a CSV file,
**so that** I don't have to add hundreds of attendees one by one.

## Acceptance criteria

1. The Event Detail page shows an "Import attendees" button (visible when event is not done/cancelled).
2. Clicking it opens a file picker accepting `.csv` files.
3. The CSV is read client-side and sent via `POST /api/events_attendee/bulk_create` with `{ csv, ... }` or as `rows`.
4. Required columns: `name`. Optional: `email`, `phone`, `party_size` (default 1), `note`.
5. On success, a summary is shown: "Imported N attendees." The list refreshes.
6. On partial failure (`mode: "partial"`), the summary shows: "Imported N of M. K failed:" with error details per row.
7. On total failure, the server error is shown.
8. A "Download template" link provides a sample CSV with the correct headers.

## Notes

OBOP's `bulk_create` accepts up to 1,000 rows per call. CSV must be UTF-8, comma or semicolon separated. The `event_id` is set by the frontend, not in the CSV. This is a production-proxy-safe call (`POST /api/events_attendee/bulk_create`).
