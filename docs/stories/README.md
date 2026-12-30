# VenueDesk — Story Index

Stories organised by category. Each story has its own file with acceptance criteria and a linked GitHub issue.

## Labels

| Label | Meaning |
|---|---|
| `type:feature` | New functionality |
| `type:bug` | Something isn't working |
| `type:ux` | UX / polish improvement |
| `type:a11y` | Accessibility |
| `module:venue-bookings` | Venue Bookings module |
| `module:events` | Events module |
| `module:common` | Shared / cross-module |
| `priority:high` | Must fix — blocking or broken |
| `priority:medium` | Should fix — noticeable gap |
| `priority:low` | Nice to have |
| `mvp` | Must ship in first sprint |

## MVP (first sprint)

| ID | Title | Type | Module | Issue |
|---|---|---|---|---|
| VB-3 | [Login screen](VB-3-login-screen.md) | feature | common | [#1](https://github.com/xavidiaz/VenueDesk/issues/1) |
| EV-1 | [Add attendee form](EV-1-add-attendee.md) | feature | events | [#7](https://github.com/xavidiaz/VenueDesk/issues/7) |
| EV-2 | [Cancel attendee action](EV-2-cancel-attendee.md) | feature | events | [#6](https://github.com/xavidiaz/VenueDesk/issues/6) |
| EV-3 | [Add programme item form](EV-3-add-programme-item.md) | feature | events | [#5](https://github.com/xavidiaz/VenueDesk/issues/5) |
| UX-1 | [Global error boundary](UX-1-error-boundary.md) | ux | common | [#10](https://github.com/xavidiaz/VenueDesk/issues/10) |
| UX-2 | [Session expiry handling](UX-2-session-expiry.md) | ux | common | [#13](https://github.com/xavidiaz/VenueDesk/issues/13) |
| UX-3 | [API error handling on data fetches](UX-3-fetch-error-handling.md) | ux | common | [#15](https://github.com/xavidiaz/VenueDesk/issues/15) |
| UX-8 | [UTC timezone fix for event timestamps](UX-8-event-timezone.md) | bug | events | [#21](https://github.com/xavidiaz/VenueDesk/issues/21) |

## Feature stories

| ID | Title | Module | Priority | Issue |
|---|---|---|---|---|
| VB-1 | [Client-side `ends_after_start` hint](VB-1-ends-after-start-hint.md) | venue-bookings | low | [#2](https://github.com/xavidiaz/VenueDesk/issues/2) |
| VB-2 | [Client-side `no_double_booking` hint](VB-2-no-double-booking-hint.md) | venue-bookings | low | [#3](https://github.com/xavidiaz/VenueDesk/issues/3) |
| EV-4 | [Programme item end time display](EV-4-programme-item-end-time.md) | events | low | [#4](https://github.com/xavidiaz/VenueDesk/issues/4) |
| EV-5 | [Client-side `ends_after_start` hint for events](EV-5-event-ends-after-start-hint.md) | events | low | [#8](https://github.com/xavidiaz/VenueDesk/issues/8) |
| EV-8 | [Bulk import attendees from CSV](EV-8-bulk-import-attendees.md) | events | medium | [#23](https://github.com/xavidiaz/VenueDesk/issues/23) |

## Edit/Update stories

| ID | Title | Module | Priority | Issue |
|---|---|---|---|---|
| VB-4 | [Edit booking](VB-4-edit-booking.md) | venue-bookings | medium | [#11](https://github.com/xavidiaz/VenueDesk/issues/11) |
| EV-6 | [Edit event](EV-6-edit-event.md) | events | medium | [#14](https://github.com/xavidiaz/VenueDesk/issues/14) |
| EV-7 | [Edit attendee](EV-7-edit-attendee.md) | events | low | [#16](https://github.com/xavidiaz/VenueDesk/issues/16) |

## Error handling stories

| ID | Title | Priority | Issue |
|---|---|---|---|
| UX-4 | [Error state on detail pages (404 / load failure)](UX-4-detail-error-state.md) | medium | [#17](https://github.com/xavidiaz/VenueDesk/issues/17) |

## UX / Polish stories

| ID | Title | Priority | Issue |
|---|---|---|---|
| UX-5 | [Loading states (spinners / skeletons)](UX-5-loading-states.md) | medium | [#18](https://github.com/xavidiaz/VenueDesk/issues/18) |
| UX-6 | [Empty states with CTAs](UX-6-empty-states-cta.md) | low | [#19](https://github.com/xavidiaz/VenueDesk/issues/19) |
| UX-7 | [Empty-select guards on create forms](UX-7-empty-select-guards.md) | low | [#20](https://github.com/xavidiaz/VenueDesk/issues/20) |
| UX-9 | [Pagination on list pages](UX-9-pagination.md) | low | [#22](https://github.com/xavidiaz/VenueDesk/issues/22) |
| UX-11 | [Auto-refresh booking list on focus](UX-11-auto-refresh.md) | low | [#44](https://github.com/xavidiaz/VenueDesk/issues/44) |
| UX-10 | [Handle denied (masked) fields](UX-10-denied-fields.md) | medium | [#24](https://github.com/xavidiaz/VenueDesk/issues/24) |

## Accessibility stories

| ID | Title | Priority | Issue |
|---|---|---|---|
| A11Y-1 | [Keyboard-navigable list rows](A11Y-1-keyboard-nav.md) | medium | [#9](https://github.com/xavidiaz/VenueDesk/issues/9) |
| A11Y-2 | [ARIA labels and roles](A11Y-2-aria-labels.md) | medium | [#12](https://github.com/xavidiaz/VenueDesk/issues/12) |

## Reviewed but not added (from obop docs)

OBOP capabilities reviewed against `docs/MODULES.md` and `docs/CONVENTIONS.md` and deemed out of scope for VenueDesk or better served elsewhere.

| OBOP capability | Reason not added |
|---|---|
| **Record history / audit trail** | OBOP tracks field changes per record. Useful, but heavy for VenueDesk's scope — record history is better viewed in the [back office](https://obop-venuedesk.lab.xavidiaz.com). |
| **`delete` command** | Records can be deleted (not just cancelled). Cancel covers the user-facing use case; delete is destructive, needs approval, and is an admin action done through the back office. |
| **`search` with cursor pagination** | OBOP's `search` returns `{ rows, total }` with an `after` cursor. UX-9 (pagination) covers this — using `search` instead of `list` is an implementation detail of that story. |
| **`bulk_upsert` / `bulk_delete`** | Useful for data management but not a VenueDesk user need. Bulk import (EV-8) covers the main case. |
| **Sequences / gapless numbering** | Not relevant — venue_bookings and events have no gapless number fields. |
| **Custom fields (`x_*`)** | OBOP supports user-defined fields. VenueDesk is a fixed-schema app; custom fields are managed through the back office. |
| **Multi-company / branch** | VenueDesk serves one venue. Multi-company is an OBOP platform feature, not a frontend concern. |
| **Ref filters already working** | Stage and category selects already filter by `active = true` per the package's `ref_filter`. No story needed. |
