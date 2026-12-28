# VB-14: Auto-played and no-show

**Priority:** High  
**Module:** venue-bookings

## User story

As a venue booker, I don't want to manually mark every booking as played. Confirmed bookings that have passed should automatically show as played. I only need to intervene when someone didn't show up, and I should be able to reverse a no-show if I made a mistake.

## Design

### Auto-played (UI-derived, no backend action)
- A confirmed booking whose `day + end_minute` is in the past displays as **"Played"** in the UI.
- No `mark_played` action is called — the state remains `confirmed` in the backend.
- The "Played" badge is derived: `state === "confirmed" && isPast(day, end_minute)`.

### No-show (new backend action)
- A new action `no_show` transitions a confirmed booking to `no_show` state.
- Only available on confirmed bookings whose time has passed (same condition as auto-played).
- Swipe right on an auto-played card → "No-show" (marks the exception).

### Undo no-show (new backend action)
- A new action `undo_no_show` transitions a `no_show` booking back to `confirmed`.
- Since the time has passed, it immediately shows as "Played" again in the UI.
- Available on `no_show` state bookings only.

## State machine (updated)

```
requested → confirm → confirmed
requested → cancel_requested → cancelled
confirmed → cancel_confirmed → cancelled
confirmed (past) → [auto-played in UI]
confirmed (past) → no_show → no_show
no_show → undo_no_show → confirmed (shows as auto-played)
```

Removed: `mark_played` action and `played` state.

## Acceptance criteria

1. Confirmed bookings past their end time show "Played" badge in the UI without any user action.
2. The "Played" display is computed client-side from `state === "confirmed"` and time comparison.
3. Swipe right on an auto-played booking shows "No-show" action strip (orange).
4. Executing no-show changes the backend state to `no_show`.
5. No-show bookings display a "No-show" badge (distinct from cancelled).
6. Swipe right on a no-show booking shows "Undo" action strip and transitions back to `confirmed`.
7. The `mark_played` action and `played` state are removed from the frontend.
8. Future bookings in `confirmed` state still show "Confirmed" badge — auto-played only applies to past bookings.

## Depends on

- **obop**: needs `no_show` and `undo_no_show` actions on `venue_bookings_booking`, and `no_show` as a valid state. This is a backend change — will need to coordinate.

## Affected files

- `src/utils/booking.ts` — add `isAutoPlayed()` helper, update state tones
- `src/utils/time.ts` — add `isPast(day, endMinute)` helper
- `src/pages/BookingsPage.tsx` — update display logic, swipe handlers
- `src/components/BookingDetailPanel.tsx` — update badge display, remove mark_played button
- `src/hooks/useSwipeAction.ts` — no changes (generic)
