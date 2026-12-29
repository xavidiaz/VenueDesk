# Tasks: M3 Redesign

Plan: [plan.md](plan.md) · Statuses: Todo → Done (agent) → Verified (evidence) · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | Layout.tsx rewritten: top app bar (56px, page title) + bottom nav (4 items, icons, labels, active pill) + full-width content area (px-4, pb-20) | AC-M3-01, AC-M3-02, AC-M3-06 | – | `pnpm vitest run` (all pass) + new Layout tests | Done | |
| T-002 | Fab position updated to sit above bottom nav; pages use Fab correctly | AC-M3-03 | T-001 | `pnpm vitest run` (all pass) | Done | |
| T-003 | FilterChips wrapped in horizontal scroll container; FilterTabs alias kept | AC-M3-04 | – | `pnpm vitest run` (all pass) | Done | |
| T-004 | BookingsPage card styling updated: rounded-2xl, padding, surface elevation, no border | AC-M3-05 | – | `pnpm vitest run` (all pass) | Done | |
| T-005 | EventsList card styling updated, same M3 pattern | AC-M3-05 | – | `pnpm vitest run` (all pass) | Done | |
| T-006 | Door, EventDetail, EventNew card/form styling updated | AC-M3-05 | – | `pnpm vitest run` (all pass) | Done | |
| T-007 | Full verification pass: all 87+ tests green, visual smoke check | AC-M3-08 | T-001..T-006 | `pnpm vitest run` (all pass) | Done | 105 tests passed, 0 failures (10 files) |

## Task details

### T-001 – App shell: top app bar + bottom nav + full-width layout
- **Inputs:** `src/Layout.tsx`, `src/main.tsx` (routes), spec §1 (bottom nav), §2 (top app bar), §6 (full-width)
- **Outcome:** Layout.tsx contains:
  - Top app bar: 56px height, page title (derived from route pathname), no nav links, no branding
  - Bottom nav: fixed bottom, 4 `<NavLink>` items (Home→`/`, Bookings→`/bookings`, Events→`/events`, Door→`/door`), each with icon (emoji or SVG) + label, active item has pill-shaped highlight behind icon + primary-colored label, inactive has muted label
  - Content area: full-width (`px-4`), bottom padding (`pb-20`), no `max-w-*`
  - New test file `src/Layout.test.tsx` with: bottom nav renders 4 items, active item has correct styling classes, top app bar shows page title, content area renders Outlet
- **Covers:** AC-M3-01, AC-M3-02, AC-M3-06
- **Out of bounds:** Page content, routing changes, Home page creation (Q1)
- **Verify:** `pnpm vitest run`
- **Note on Home nav item:** The bottom nav "Home" item links to `/` which currently renders BookingsPage. This is correct until Q1 is resolved; no routing change needed.

### T-002 – Fab position above bottom nav
- **Inputs:** `src/components/ui.tsx` (Fab component), spec §3
- **Outcome:** Fab's `className` updated from `bottom-6` to `bottom-20` so it sits above the bottom nav bar. No other Fab changes.
- **Covers:** AC-M3-03
- **Out of bounds:** Fab behavior, page-level Fab usage logic
- **Verify:** `pnpm vitest run`

### T-003 – FilterChips horizontal scroll wrapper
- **Inputs:** `src/components/ui.tsx` (FilterChips), spec §4
- **Outcome:** FilterChips renders inside a horizontally scrollable container (`flex overflow-x-auto gap-2 pb-1 -mb-1`) so chips scroll on small screens. No styling changes to individual chips (already M3-styled).
- **Covers:** AC-M3-04
- **Out of bounds:** FilterTabs alias removal, chip styling changes
- **Verify:** `pnpm vitest run`

### T-004 – BookingsPage M3 card styling
- **Inputs:** `src/pages/BookingsPage.tsx`, spec §5 (cards)
- **Outcome:** Booking cards use `rounded-2xl`, increased padding, `bg-base-100` on `bg-base-200` background, no visible border, subtle shadow. Remove any remaining `PageHeader` "+ New" button usage if present (FAB handles creation).
- **Covers:** AC-M3-05
- **Out of bounds:** Booking logic, state, API calls
- **Verify:** `pnpm vitest run`

### T-005 – EventsList M3 card styling
- **Inputs:** `src/pages/EventsList.tsx`, spec §5
- **Outcome:** Event cards use same M3 card pattern as T-004. Remove any header "+ New" button (FAB handles it).
- **Covers:** AC-M3-05
- **Out of bounds:** Event logic, routing
- **Verify:** `pnpm vitest run`

### T-006 – Door, EventDetail, EventNew M3 styling
- **Inputs:** `src/pages/Door.tsx`, `src/pages/EventDetail.tsx`, `src/pages/EventNew.tsx`, spec §5
- **Outcome:** Cards and form containers updated to M3 styling: `rounded-2xl`, padding, surface elevation. Form inputs keep DaisyUI defaults.
- **Covers:** AC-M3-05
- **Out of bounds:** Page behavior, validation, API calls
- **Verify:** `pnpm vitest run`

### T-007 – Full verification pass
- **Inputs:** All prior tasks complete
- **Outcome:** All tests pass. Visual smoke test confirms: bottom nav visible, top app bar shows titles, FAB above nav on Bookings/Events, cards styled, full-width layout.
- **Covers:** AC-M3-08
- **Out of bounds:** New feature work
- **Verify:** `pnpm vitest run` (87+ tests pass, 0 failures)
