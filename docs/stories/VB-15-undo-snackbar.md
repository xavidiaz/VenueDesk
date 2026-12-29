# VB-15: Undo snackbar for swipe actions

**Priority:** High
**Module:** venue-bookings

## User story

As a venue booker, when I swipe to confirm, cancel, or mark a booking, I want a brief chance to undo the action before it commits, so I don't accidentally change a booking's state.

## Design

When a swipe passes the threshold:
1. The card stays in the list but dims (reduced opacity) to signal a pending action.
2. A snackbar appears at the bottom of the screen: `"<Action> <performer name>" [Undo]`
3. After 3 seconds, the action is committed (API call fires), the card updates, and the snackbar disappears.
4. If the user taps "Undo" before the timer expires, the action is cancelled, the card restores to full opacity, and the snackbar disappears.
5. Only one pending action at a time. If the user swipes another card while one is pending, the first action commits immediately, then the new one starts its 3s timer.

## Acceptance criteria

1. All swipe actions (confirm, cancel_requested, cancel_confirmed, no_show, undo_no_show) go through the undo snackbar.
2. The snackbar shows the action name and the performer's name.
3. Tapping "Undo" within 3 seconds cancels the pending action.
4. After 3 seconds without undo, the API action fires and the list refreshes.
5. The pending card is visually dimmed (opacity ~50%) while waiting.
6. A new swipe while one is pending commits the pending action immediately.
7. The snackbar is positioned above the FAB (bottom ~6rem).

## Affected files

- `src/hooks/useUndoSnackbar.ts` — new hook managing pending action, timer, undo
- `src/components/UndoSnackbar.tsx` — new component: snackbar UI
- `src/pages/BookingsPage.tsx` — wire swipe handlers through the undo flow instead of calling API directly
