# Spec: Material Design 3 Redesign

Status: Approved 2026-12-28
Owner: Javier (product owner) · Date: 2026-12-28

## Problem

The app looks like a standard web page (top navbar, centered max-width container, rectangular buttons). The user wants a mobile-app feel like Gmail Android — Material Design 3 patterns, mobile-first.

## Scope

| | |
|---|---|
| **In scope** | FAB pattern, M3 filter chips, card styling, full-width layout — applied to Bookings page (the only active section) |
| **Out of scope** | Business logic, API calls, state management, routing structure, new features |
| **Constraint** | Pure visual — no behavioral changes. All existing tests must keep passing. |

## M3 patterns to apply

### ~~1. Bottom navigation bar~~ — Deferred

- Deferred: only Bookings is active; no navigation needed yet. Will revisit when Events/Door are live.
### ~~2. Top app bar~~ — Deferred

- Deferred: single-section app doesn't need a title bar. BookingsPage has its own sticky header.

### 3. FAB (Floating Action Button)

- Circular/rounded button, bottom-right.
- Primary color, "+" icon.
- Used on: Bookings (opens create panel).
- DaisyUI: positioned `fixed bottom-6 right-4 z-30`.

### 4. Filter chips (replaces FilterTabs)

- Pill-shaped chips in a horizontal scrollable row.
- Active chip: filled with primary color at low opacity, primary text.
- Inactive: outlined, muted text.
- Rounded: `rounded-full` (fully pill-shaped).
- Used on: Bookings, Events.
- The stage dropdown on Bookings becomes an additional chip or stays as a dropdown — keep the dropdown, it's a selection not a filter toggle.

### 5. Cards

- Larger border-radius (`rounded-2xl` = 1rem).
- More padding.
- Subtle surface elevation (slight shadow or background color step).
- Tappable feel: full-width, no visible border. Use `bg-base-100` on `bg-base-200` background.

### 6. Full-width layout

- Remove `max-w-4xl mx-auto` from Layout.tsx.
- Content goes edge-to-edge with horizontal padding (`px-4`).

### ~~7. Home page~~ — N/A

- No Home page exists (D-M3-005). BookingsPage is the index route.

## File plan

| Action | File | Change |
|---|---|---|
| Minimal | `src/Layout.tsx` | Full-width content wrapper only (no nav, no app bar) |
| Rewrite | `src/components/ui.tsx` | `FilterChips` (replaces `FilterTabs`), update `ActionButton`, `StatusBadge`, `Empty`, `PageHeader` styling. Add `Fab` component. |
| Modify | `src/pages/BookingsPage.tsx` | Use `FilterChips`, remove `PageHeader` "+ New" button (FAB replaces it) |
| Modify | `src/pages/EventsList.tsx` | Use `FilterChips`, remove `PageHeader` "+ New" button (FAB replaces it) |
| ~~Modify~~ | ~~`src/pages/Home.tsx`~~ | N/A — no Home page (D-M3-005) |
| Modify | `src/pages/Door.tsx` | Updated card/input styling |
| Modify | `src/pages/EventDetail.tsx` | Updated card styling |
| Modify | `src/pages/EventNew.tsx` | Updated form styling |
| Modify | `src/index.css` | M3 tokens if needed |

## Decisions

- ~~D-M3-001: Bottom nav on all screen sizes.~~ Deferred — only Bookings is active; no navigation needed.
- D-M3-002: FAB only on list pages with a create action (Bookings for now).
- D-M3-003: Keep the stage filter as a dropdown, not a chip (it's a selection, not a toggle).
- D-M3-004: No animation/transitions required. Nice-to-have only.
- D-M3-005: No Home page. BookingsPage is the index route. No bottom nav or top app bar until more sections are live.
- D-M3-006: Bottom nav and top app bar deferred — single-section app doesn't need them. Revisit when Events/Door go live.
