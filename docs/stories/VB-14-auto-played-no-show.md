# VB-14: Auto-played, no-show, and undo actions

**Priority:** High  
**Module:** venue-bookings  
**Supersedes:** [VB-7](VB-7-day-of-checkoff.md) (manual day-of check-off replaced by auto-played)

## User story

As a venue booker, I don't want to manually mark every booking as played. Confirmed bookings that have passed should automatically show as played. I only need to intervene when someone didn't show up, and I should be able to reverse a no-show, an undo a played, or undo a cancellation if I made a mistake.

## Design

### Auto-played (UI-derived, no backend action)
- A confirmed booking whose `day + end_minute` is in the past displays as **"Played"** in the UI.
- No `mark_played` action is called — the state remains `confirmed` in the backend.
- The "Played" badge is derived: `state === "confirmed" && isPast(day, end_minute)`.

### No-show (backend action)
- Action `no_show` transitions a confirmed booking to `no_show` state.
- Only available on confirmed bookings whose time has passed (same condition as auto-played).
- Swipe right on an auto-played card → "No-show" (marks the exception).

### Undo no-show (backend action)
- Action `undo_no_show` transitions a `no_show` booking back to `confirmed`.
- Since the time has passed, it immediately shows as "Played" again in the UI.
- Available on `no_show` state bookings only.

### Undo played (backend action — new)
- Action `undo_played` transitions a `played` booking back to `confirmed`.
- Available on bookings in the real `played` backend state only (not auto-played).
- Since the time has passed, it shows as auto-played in the UI after undo.

### Undo cancel (backend action — new)
- Action `undo_cancel` transitions a `cancelled` booking back to `confirmed`.
- Available on bookings in `cancelled` state only.
- The booking reappears in the active list.

## State machine (updated)

```
requested → confirm → confirmed
requested → cancel_requested → cancelled
confirmed → cancel_confirmed → cancelled
confirmed (past) → [auto-played in UI]
confirmed (past) → no_show → no_show
no_show → undo_no_show → confirmed (shows as auto-played)
played → undo_played → confirmed (shows as auto-played if past)
cancelled → undo_cancel → confirmed
```

The backend `played` state and `mark_played` action still exist but VenueDesk does not use `mark_played`. Bookings in the real `played` state (set via other means) can be undone.

## Acceptance criteria

1. Confirmed bookings past their end time show "Played" badge in the UI without any user action.
2. The "Played" display is computed client-side from `state === "confirmed"` and time comparison.
3. Swipe right on an auto-played booking shows "No-show" action strip (orange).
4. Executing no-show changes the backend state to `no_show`.
5. No-show bookings display a "No-show" badge (distinct from cancelled).
6. Swipe right on a no-show booking shows "Undo" action strip and transitions back to `confirmed`.
7. Bookings in the real `played` backend state show an "Undo" swipe action that calls `undo_played`.
8. Bookings in `cancelled` state show an "Undo" swipe action that calls `undo_cancel`.
9. Future bookings in `confirmed` state still show "Confirmed" badge — auto-played only applies to past bookings.

## Depends on

- **obop 0.3.0**: `no_show`, `undo_no_show`, `undo_played`, `undo_cancel` actions on `venue_bookings_booking` (merged in SpaceCorps/obop#437).

## Affected files

- `src/utils/booking.ts` — `isAutoPlayed()` helper, state tones
- `src/utils/time.ts` — `isPast(day, endMinute)` helper
- `src/pages/BookingsPage.tsx` — display logic, swipe handlers
- `src/components/BookingDetailPanel.tsx` — badge display, action buttons
