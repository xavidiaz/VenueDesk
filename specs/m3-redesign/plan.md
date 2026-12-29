# Plan: M3 Redesign

Status: Approved
Spec: [spec.md](spec.md) · Approved by (developers): Javier · Date: 2026-12-29

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-29 | Draft | Initial plan from approved spec |

## Summary

Replace the app's visual shell with Material Design 3 patterns: bottom navigation bar, compact top app bar with page title, FAB on list pages, filter chips, updated card styling, and full-width layout. No behavioral, routing, or state management changes — purely visual/structural CSS and JSX.

## Technical context
- Stack: React 19 + Vite + TypeScript + DaisyUI 5 + Tailwind CSS 4
- Layout: `src/Layout.tsx` currently minimal (`<div><Outlet/></div>`), no app bar or nav
- UI components: `src/components/ui.tsx` already has `FilterChips`, `Fab`, `QuickAction`, `PageHeader` (some from prior bookings-page work)
- Routes (in `main.tsx`): index→BookingsPage, /bookings, /events, /events/new, /events/:id, /door
- M3 CSS tokens and animations already exist in `src/index.css`
- Tests: 87 passing (7 files), all via Vitest + jsdom + Testing Library
- **No Home page exists.** The spec lists "Home" as a nav section and describes Home page changes, but there is no `Home.tsx` and the index route renders `BookingsPage`. See open question Q1.

## Architecture and boundaries

### App shell (Layout.tsx)
Owns: top app bar, bottom navigation bar, page title, full-width content wrapper.
- Top app bar: 56px, page title (passed from route or derived from pathname), no nav links.
- Bottom nav: fixed bottom, 4 items (Home, Bookings, Events, Door), each with icon + label. Active item has pill-shaped highlight + primary color. Uses `<NavLink>` from react-router.
- Content area: full-width `px-4 pb-20`, no max-width constraint.
- Provides page title context to children OR derives it from route.

### UI components (ui.tsx)
Already has FilterChips, Fab, PageHeader, QuickAction. Changes:
- `FilterChips`: already M3-styled, may need minor tweaks (horizontal scroll wrapper).
- `Fab`: already implemented; adjust `bottom` position to sit above bottom nav (`bottom-20` per spec).
- `PageHeader`: currently renders only `right` slot; remove entirely or keep as passthrough — pages that used it for title already don't render one.
- `QuickAction`: already M3-styled with `rounded-3xl`.
- Card styling updates: larger `rounded-2xl`, surface elevation pattern.

### Page modifications
- **BookingsPage**: swap `FilterTabs` → `FilterChips` (alias exists), remove any header "New" button (FAB handles it), update card classes.
- **EventsList**: same FilterTabs→FilterChips swap, remove header "New" button, update card classes.
- **Door**: updated card/input styling only.
- **EventDetail, EventNew**: updated card/form styling only.
- **Home page**: see Q1.

### File changes
| File | Change type | Description |
|---|---|---|
| `src/Layout.tsx` | Rewrite | Top app bar + bottom nav + full-width content area |
| `src/components/ui.tsx` | Modify | Horizontal scroll wrapper for FilterChips, adjust Fab position, card helper if needed |
| `src/pages/BookingsPage.tsx` | Modify | Card styling updates, ensure FilterChips used, remove any header "+New" |
| `src/pages/EventsList.tsx` | Modify | Card styling updates, ensure FilterChips used, remove any header "+New" |
| `src/pages/Door.tsx` | Modify | Card/input styling |
| `src/pages/EventDetail.tsx` | Modify | Card styling |
| `src/pages/EventNew.tsx` | Modify | Form/card styling |
| `src/index.css` | Modify | Bottom nav styles, any new M3 tokens |

## Risks
| Risk | Mitigation |
|---|---|
| Test breakage from DOM structure changes in Layout | Tests use Testing Library queries (text, role), not DOM structure; Layout currently has no testable structure. Verify all 87 tests pass after each task. |
| Fab position conflict with bottom nav | Spec defines `bottom-20 right-4 z-30`; Fab already uses `bottom-6`; update to `bottom-20`. |
| FilterChips/FilterTabs alias confusion | Alias already exists in ui.tsx; pages import FilterTabs which re-exports FilterChips. No action needed beyond eventual cleanup. |
| Home page doesn't exist | Blocked on Q1; plan tasks without Home page, add it only if owner confirms. |

## Test strategy
- **Regression**: All 87 existing tests must pass after every task (`pnpm vitest run`).
- **Unit (new)**: Bottom nav renders 4 items, active item has correct classes, page title displays. Test Layout in isolation with MemoryRouter.
- **Visual smoke**: Dev server manual check (not automated).
- No new behavioral tests needed — this is a purely visual change.

## Traceability

The spec has no formal AC IDs; deriving them from the 7 numbered spec sections:

| AC | Description | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|---|
| AC-M3-01 | Bottom nav: 4 items, icons+labels, active pill highlight, fixed bottom, all breakpoints | T-001 | `Layout.test: bottom nav renders 4 items`, `active item has pill highlight` | `pnpm vitest run` | Todo |
| AC-M3-02 | Top app bar: 56px, page title, no nav links | T-001 | `Layout.test: top app bar shows page title` | `pnpm vitest run` | Todo |
| AC-M3-03 | FAB: bottom-right above bottom nav, primary, "+", on Bookings & Events only | T-002 | `Layout.test: FAB not rendered by Layout` (FAB is page-owned; existing BookingsPage tests cover FAB presence) | `pnpm vitest run` | Todo |
| AC-M3-04 | Filter chips: pill-shaped, horizontal scroll, active/inactive styling | T-003 | Existing FilterChips usage in BookingsPage tests | `pnpm vitest run` | Todo |
| AC-M3-05 | Cards: rounded-2xl, more padding, surface elevation, full-width, no visible border | T-004 | Existing card-rendering tests still pass | `pnpm vitest run` | Todo |
| AC-M3-06 | Full-width layout: no max-w, px-4 padding, pb-20 for bottom nav | T-001 | `Layout.test: content area has full-width classes` | `pnpm vitest run` | Todo |
| AC-M3-07 | Home page: N/A — no Home page exists, BookingsPage is "Home" (D-M3-005) | — | — | — | N/A |
| AC-M3-08 | All existing tests pass | T-007 | Full suite | `pnpm vitest run` (87 pass) | Todo |

## Review checklist
- [x] Nothing missing from the spec (except Q1: Home page)
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test (except AC-M3-07, blocked)

