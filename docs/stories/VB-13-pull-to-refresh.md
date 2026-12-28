# VB-13: Pull to refresh

**Priority:** Medium  
**Module:** venue-bookings

## User story

As a venue booker, I want to pull down on the booking list to refresh the data, so I can see the latest changes without switching tabs or reloading the page.

## Acceptance criteria

1. Pulling down on the booking list past a threshold (60px) triggers a data refresh.
2. A loading indicator appears at the top during the refresh.
3. The pull gesture shows a visual cue (spinner icon that rotates proportionally to pull distance).
4. If released before the threshold, no refresh occurs and the indicator snaps back.
5. During refresh, the existing list stays visible (no skeleton flash for pull-to-refresh).
6. After refresh, the indicator hides with a smooth animation.

## Technical approach
- Custom `usePullToRefresh` hook handling `touchstart`/`touchmove`/`touchend` on the scroll container
- CSS `transform: translateY()` on the content area
- Spinner icon rotates based on pull distance
- Only activates when scroll position is at top (scrollTop === 0)

## Affected files
- `src/hooks/usePullToRefresh.ts` — new hook
- `src/pages/BookingsPage.tsx` — wrap content with pull-to-refresh behavior
