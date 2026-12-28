# VB-10: Loading states and progressive UX

**Priority:** High  
**Module:** venue-bookings (cross-cutting)

## User story

As a booker using the app on a mobile connection, I want clear feedback while content loads, smooth pagination when the list grows, and graceful handling of missing images or slow responses, so the app feels responsive and trustworthy.

## Acceptance criteria

### Loading states
1. **Skeleton loaders**: When the booking list is loading, the page shows skeleton placeholder cards (not a blank screen or spinner).
2. **Button loading state**: When a state action (Confirm, Cancel, Mark Played) is in progress, the button shows a loading indicator and is disabled.
3. **Form submit loading**: The Create/Update button shows "Saving…" and is disabled during submission (already partially done).

### Infinite scroll / pagination
4. **Paginated fetch**: The booking list fetches a page at a time (e.g. 20 items) instead of all bookings at once.
5. **Infinite scroll**: When the user scrolls to the bottom of the list, the next page loads automatically.
6. **End-of-list indicator**: When all bookings are loaded, show a subtle "No more bookings" message (not another loading skeleton).
7. **Pull-to-refresh** _(stretch)_: Pulling down on the list refreshes the current filter.

### Empty and error states
8. **Empty state per filter**: Each filter tab shows a contextual empty message (e.g. "No bookings today" for Today, "No pending requests" for Requested).
9. **Network error state**: If the API call fails, show an error message with a "Retry" button instead of a blank screen.
10. **Offline indicator** _(stretch)_: When the device is offline, show a banner and use cached data if available.

### Image and content fallback
11. **Fallback avatars**: If performer images are added later, show initials or a generic icon when the image fails to load.
12. **Truncation**: Long performer names are truncated with ellipsis on the card, full name shown in the detail panel.

### Transitions
13. **Panel transitions**: The side panel slides in/out with a smooth animation (not an instant appear/disappear).
14. **List transitions**: Cards animate in when the list loads or filters change (subtle fade-in).
15. **Optimistic updates** _(stretch)_: Mark Played updates the card badge immediately, reverting on error.

## Technical notes

- Pagination depends on obop's `list` API supporting `offset`/`limit` or cursor-based pagination — check the API contract.
- Skeleton loaders: use daisyUI's `skeleton` class or a simple shimmer component.
- Infinite scroll: `IntersectionObserver` on a sentinel element at the bottom.
- Panel animations: CSS transitions on transform/opacity, or daisyUI drawer.
- Stretch goals are nice-to-have; core items are 1, 2, 4, 5, 8, 9, 12, 13.

## Affected screens

- `src/pages/BookingsPage.tsx` — list loading, pagination, empty states
- `src/components/BookingDetailPanel.tsx` — action button states
- `src/components/BookingForm.tsx` — submit state (partial)
- `src/components/SidePanel.tsx` — panel animation
- `src/components/ui.tsx` — new Skeleton component
