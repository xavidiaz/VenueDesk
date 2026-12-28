# VB-12: Swipe actions on booking cards

**Priority:** High  
**Module:** venue-bookings

## User story

As a venue booker, I want to swipe booking cards left or right to quickly confirm, mark played, or cancel bookings without opening the detail panel, so I can process my daily schedule faster.

## Acceptance criteria

### Right swipe — positive action
1. Swiping a **requested** card right reveals a green "Confirm" strip and executes `confirm` action on release past threshold (40% of card width).
2. Swiping a **confirmed** card right reveals a green "Played" strip and executes `mark_played` action on release past threshold.
3. Cards in **played** or **cancelled** state do not respond to right swipe (no action available).

### Left swipe — cancel action
4. Swiping a **requested** card left reveals a red "Cancel" strip and executes `cancel_requested` with a confirm dialog on release past threshold.
5. Swiping a **confirmed** card left reveals a red "Cancel" strip and executes `cancel_confirmed` with a confirm dialog on release past threshold.
6. Cards in **played** or **cancelled** state do not respond to left swipe.

### Interaction details
7. The card translates horizontally following the finger; the action strip is revealed behind.
8. If released before the threshold, the card springs back to its original position (spring animation).
9. After a successful action, the list refreshes automatically.
10. During the action API call, the card shows a brief loading state (opacity reduction).

## Technical approach
- Custom `useSwipeAction` hook handling `touchstart`/`touchmove`/`touchend`
- CSS `transform: translateX()` for smooth card movement
- `touch-action: pan-y` on cards to allow vertical scroll while capturing horizontal swipe
- Action strip is an absolutely positioned div behind the card
- Threshold: 40% of card width
- Spring-back animation uses `var(--spring-expressive)` timing

## Affected files
- `src/hooks/useSwipeAction.ts` — new hook
- `src/pages/BookingsPage.tsx` — wrap cards with swipe behavior
- `src/index.css` — swipe strip styles
