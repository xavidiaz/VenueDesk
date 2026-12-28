# Spec: Material Design 3 Redesign

Status: Approved 2026-12-28
Owner: Javier (product owner) · Date: 2026-12-28

## Problem

The app looks like a standard web page (top navbar, centered max-width container, rectangular buttons). The user wants a mobile-app feel like Gmail Android — Material Design 3 patterns, mobile-first.

## Scope

| | |
|---|---|
| **In scope** | App shell (Layout), bottom navigation bar, top app bar, FAB pattern, M3 filter chips, card styling, full-width layout, all 4 nav sections (Home, Bookings, Events, Door) |
| **Out of scope** | Business logic, API calls, state management, routing structure, new features |
| **Constraint** | Pure visual — no behavioral changes. All existing tests must keep passing. |

## M3 patterns to apply

### 1. Bottom navigation bar (replaces top nav links)

- Fixed to bottom of viewport.
- 4 items: Home, Bookings, Events, Door.
- Each item: icon (SVG or emoji) + label below.
- Active item: filled/tinted icon, primary-colored label.
- Inactive: outlined icon, muted label.
- M3 indicator: active item has a pill-shaped highlight behind the icon.
- On desktop (≥768px): same bottom nav (apps like Gmail keep it on tablets too). Hide the current desktop text nav links.

### 2. Top app bar

- Replaces the current `navbar` with logo + text links.
- Shows page title centered or left-aligned, no nav links.
- Compact: 56px height.
- On pages with the FAB, no "New" button in the top bar.
- VenueDesk branding stays but moves to Home page content, not the app bar.

### 3. FAB (Floating Action Button)

- Circular/rounded button, bottom-right, above the bottom nav.
- Primary color, "+" icon.
- Used on: Bookings (opens create panel), Events (navigates to /events/new).
- Not on: Home (has quick actions), Door (no create action).
- DaisyUI: positioned `fixed bottom-20 right-4 z-30` (above the bottom nav).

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
- Bottom padding to account for bottom nav (`pb-20`).

### 7. Home page

- Remove the current `PageHeader` / "Welcome" heading.
- Quick actions become M3 cards or large tappable tiles.
- Upcoming sections stay, with updated card styling.

## File plan

| Action | File | Change |
|---|---|---|
| Rewrite | `src/Layout.tsx` | Top app bar + bottom nav + full-width content area |
| Rewrite | `src/components/ui.tsx` | `FilterChips` (replaces `FilterTabs`), update `ActionButton`, `StatusBadge`, `Empty`, `PageHeader` styling. Add `Fab` component. |
| Modify | `src/pages/BookingsPage.tsx` | Use `FilterChips`, remove `PageHeader` "+ New" button (FAB replaces it) |
| Modify | `src/pages/EventsList.tsx` | Use `FilterChips`, remove `PageHeader` "+ New" button (FAB replaces it) |
| Modify | `src/pages/Home.tsx` | M3 tile layout for quick actions, remove generic heading |
| Modify | `src/pages/Door.tsx` | Updated card/input styling |
| Modify | `src/pages/EventDetail.tsx` | Updated card styling |
| Modify | `src/pages/EventNew.tsx` | Updated form styling |
| Modify | `src/index.css` | M3 tokens if needed |

## Decisions

- D-M3-001: Bottom nav on all screen sizes (like Gmail on tablets). No hamburger menu.
- D-M3-002: FAB only on list pages with a create action (Bookings, Events).
- D-M3-003: Keep the stage filter as a dropdown, not a chip (it's a selection, not a toggle).
- D-M3-004: No animation/transitions required. Nice-to-have only.
