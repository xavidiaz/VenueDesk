# UX-11: Auto-refresh booking list on focus

**Priority:** Low  
**Module:** common

## User story

As a booker switching between VenueDesk and the back office (or another tab), I want the booking list to refresh automatically when I return to the app, so I always see the latest data without manually pulling to refresh.

## Acceptance criteria

1. **Refetch on window focus**: When the browser tab regains focus (`visibilitychange` or `focus` event), the current booking list refetches using the active filters.
2. **Debounced**: Rapid tab-switching does not fire multiple requests; the refetch is debounced (e.g. ignore re-focus within 5 seconds of the last fetch).
3. **No loading flash**: The refetch happens in the background — the existing list stays visible. A skeleton or spinner only shows if the list was empty.
4. **Applies to all list pages**: The pattern works for both bookings and events (when events is active).

## Notes

- Pull-to-refresh (VB-13) already allows manual refresh; this complements it.
- Interval polling was considered but adds unnecessary requests when the user is actively on the page. Focus-based refresh is lighter.
- If a richer data layer (e.g. TanStack Query) is adopted later, this becomes `refetchOnWindowFocus: true`.
