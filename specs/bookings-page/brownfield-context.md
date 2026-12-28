# Brownfield context: Bookings page

Discovered: 2026-12-28 · By: spec agent · Baseline: no test suite exists (zero tests)

Observed behavior is **evidence**, not necessarily the desired future contract.

## Repository structure

```
src/
├── api/
│   ├── client.ts       # Generic OBOP REST client (list, search, get, create, update, runAction)
│   └── types.ts        # TS interfaces: Booking, Stage, BookingState, plus Events models
├── components/
│   └── ui.tsx          # Shared: PageHeader, ActionButton, FilterTabs, StatusBadge, Field, Empty, QuickAction
├── pages/
│   ├── Home.tsx           # Dashboard — upcoming bookings + events, quick-action buttons
│   ├── BookingsList.tsx   # List with 5 filter tabs, navigates to /bookings/new and /bookings/:id
│   ├── BookingNew.tsx     # Create form, navigates to /bookings/:id on success
│   ├── BookingDetail.tsx  # Read-only detail + state actions (confirm, cancel, mark_played)
│   ├── Events*.tsx / Door.tsx  # Separate module, not in scope
├── utils/
│   └── time.ts         # minutesToTime, formatDate, formatDatetime, today
├── Layout.tsx          # App shell: top navbar with nav links, <Outlet />
└── main.tsx            # BrowserRouter with 8 routes inside a Layout wrapper
```

## Public contracts (must be preserved unless a decision says otherwise)

### Routes

| Route | Component | Behavior |
|---|---|---|
| `/bookings` | `BookingsList` | List with filter tabs, links to detail and new |
| `/bookings/new` | `BookingNew` | Create form | 
| `/bookings/:id` | `BookingDetail` | Read-only detail + state-action buttons |

**D-002 says:** Remove `/bookings/new` and `/bookings/:id`. Single page at `/bookings`.

### API calls used by bookings pages

| Page | Calls |
|---|---|
| BookingsList | `list("venue_bookings_stage")` (all, for name lookup); `list("venue_bookings_booking", { filter, order: [day asc, start_minute asc] })` |
| BookingNew | `list("venue_bookings_stage", { filter: [active=true] })` (for select); `create("venue_bookings_booking", fields)` |
| BookingDetail | `get("venue_bookings_booking", id)` + `get("venue_bookings_stage", booking.stage_id)`; `runAction("venue_bookings_booking", action, id)` |

### API client (`src/api/client.ts`)

Generic OBOP client. Functions used by bookings: `list`, `get`, `create`, `runAction`. `update` exists but is **unused** — needed for VB-4 edit. `search` exists (returns `{rows, total}`) but bookings pages use `list` (returns plain array).

### Home page cross-reference

`Home.tsx` links to `/bookings` via QuickAction "All Bookings" and to `/bookings/new` via "New Booking". It also shows upcoming bookings inline. **Home.tsx is out of scope for this feature** but the "New Booking" quick-action currently navigates to `/bookings/new`, which will be removed (D-002). The Home page will need its quick-action target updated — record as a side effect.

## Data representations and formats

| Item | Format | Source |
|---|---|---|
| Booking dates | `YYYY-MM-DD` string (`day` field) | `types.ts` line 17 |
| Times | `number` (minutes after midnight, 0–1440) | `types.ts` lines 19–20 |
| Time display | `HH:MM` via `minutesToTime()` | `utils/time.ts` |
| Date display | Locale short (`Wed, Dec 28`) via `formatDate()` | `utils/time.ts` |
| Booking IDs | UUIDv7 string | OBOP server-assigned |
| State | `"requested" | "confirmed" | "played" | "cancelled"` | `types.ts` line 9 |

## Undocumented rules

1. **Stage name resolution is inconsistent.** `BookingsList` fetches *all* stages (no active filter) and builds a `Map<id, name>` for display. `BookingNew` fetches only *active* stages (for the select dropdown). `BookingDetail` fetches a single stage by ID (`get`). The new page must decide: fetch all stages once and share, or fetch per-context.

2. **Filter tab default index.** `BookingsList` defaults to `active = 2` (index 2 = "Coming up"), not "All" (index 0). This is an intentional UX choice — the booker sees upcoming non-cancelled bookings first.

3. **State badge tone map** is duplicated: defined identically in `BookingsList.tsx` (line 23–28), `BookingDetail.tsx` (line 8–13), and `Home.tsx` (line 8–13). The map (`requested→info, confirmed→warn, played→ok, cancelled→neutral`) matches SPEC §4.3.

4. **No confirm dialogs.** SPEC §4.3 says `mark_played`, `cancel_requested`, and `cancel_confirmed` should have confirm dialogs. The current `BookingDetail` fires `runAction` directly without `window.confirm()`. This is a gap vs. the spec, but existing behavior.

5. **`timeToMinutes` is local to `BookingNew`.** Defined inline (line 32–35), not in `utils/time.ts`. Converts `"HH:MM"` → number. The edit form will need the same conversion.

6. **Create form defaults.** Day defaults to `today()`. Start defaults to `"21:00"`, end to `"23:00"`. Stage defaults to the first active stage. These are hardcoded in `BookingNew`.

7. **Navigation after create.** `BookingNew` navigates to `/bookings/${created.id}` on success. With D-002 removing that route, the new page should open the detail panel instead.

8. **No loading state on list.** `BookingsList` renders an empty state immediately while data loads (no spinner). `BookingDetail` shows a spinner while loading.

## Shared UI components (from `src/components/ui.tsx`)

| Component | Props | Used by bookings |
|---|---|---|
| `PageHeader` | `title: string, right?: ReactNode` | All 3 pages |
| `ActionButton` | `children, onClick, variant (primary/danger/secondary), disabled, size (sm/md)` | All 3 pages |
| `FilterTabs` | `filters: {label}[], active: number, onChange` | BookingsList |
| `StatusBadge` | `label: string, tone?: string` | BookingsList, BookingDetail |
| `Field` | `label: string, children: ReactNode` | BookingNew |
| `Empty` | `message: string` | BookingsList |

**No drawer/panel component exists.** The side panel (D-001) is new UI that must be built.

## Styling

- Tailwind CSS 4 + daisyUI 5
- Card pattern: `card bg-base-100 shadow-sm border border-base-200`
- Form inputs: daisyUI classes (`select-bordered`, `input-bordered`, `textarea-bordered`)
- Layout: `max-w-4xl mx-auto px-4 py-6` in `Layout.tsx`
- Responsive: navbar hides desktop links on mobile (`hidden md:flex`), shows hamburger menu

## Persistence

None in the frontend. All data is in OBOP (in-memory, resets nightly). No localStorage, no cookies, no IndexedDB. Auth token is in-memory only.

## Jobs, config and side effects

- No scheduled jobs in the frontend.
- `VITE_OBOP_URL` and `VITE_OBOP_TOKEN` configure API access (empty in production; proxy injects token).
- Data resets nightly at 04:00 and on each deploy (OBOP in-memory).

## Test fixtures

No test suite exists. No test files found. Baseline: 0 tests.

## Conflicts with current best practice (recorded, not fixed)

| Observed | Preferred | Clients depend on it? | Decision |
|---|---|---|---|
| No confirm dialogs on destructive actions (cancel, mark_played) | SPEC §4.3 says confirm dialogs for `mark_played`, `cancel_requested`, `cancel_confirmed` | No external clients (single-page app) | Out of scope for this feature; record as known gap |
| State badge tone map duplicated in 3 files | Single shared constant | Code only, not user-visible | Can be consolidated during implementation |
| `timeToMinutes` defined locally in BookingNew | Should be in `utils/time.ts` | Code only | Can be moved during implementation |
| BookingsList fetches all stages (including inactive) for name display | Should match — inactive stages can still appear on old bookings | Correct behavior for display | Keep as-is |

## Unknowns → research tasks

- [ ] Does `Home.tsx` "New Booking" quick-action need updating when `/bookings/new` is removed? (Yes — it navigates to `/bookings/new`. Must change to `/bookings` with panel-open signal, or be handled separately.)
- [ ] Should the stage filter in the list (issue #32 AC 3: "filter by stage") be a separate dropdown, a FilterTabs entry, or something else? (Open question for spec.)
- [ ] Does the drawer need to work on mobile? The layout already has a responsive hamburger menu, but a right-side drawer on a phone may need full-width treatment. (Open question for spec.)
