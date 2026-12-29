# Brownfield context: Undo snackbar (VB-15)

Discovered: 2026-12-29 · By: SpecUndoSnackbar agent

Observed behavior is **evidence**, not necessarily the desired future contract.

## Swipe action pipeline (current)

```
User swipe → useSwipeAction (threshold 0.4) → handler fires immediately → runAction(API) → setRefreshKey
```

### `useSwipeAction` hook (`src/hooks/useSwipeAction.ts`)

- Pointer Events (unified touch + mouse), with legacy Touch aliases for tests.
- Tracks `offset` (px), `busy`, `swiping`, `direction` state.
- **Threshold**: fraction of card width (default 0.4). When exceeded on pointer-up, the `onSwipeRight`/`onSwipeLeft` handler is called **immediately**.
- During handler execution: `busy = true`, `offset` reset to 0 on completion.
- The hook does **not** return the card ref or card width; it stores width internally from `elementWidth.current` (default 400, updated from pointer-up target).
- Spring-back: when threshold is not met, `offset` resets to 0. CSS class `swipe-card-spring` provides the transition.

### `SwipeableCard` component (`src/components/SwipeableCard.tsx`)

- Wraps children in a `.swipe-card-wrapper` with colored action strips behind.
- Applies `translateX(offset)` inline, `swipe-card-spring` transition class when not actively swiping.
- Shows `opacity-50` when `swipe.busy` is true (action in flight).
- Strips show directional labels + icons (checkmark right, X left).
- Click suppressed while swiping or offset ≠ 0.

### `BookingsPage` swipe wiring (`src/pages/BookingsPage.tsx:242–281`)

- `swipeHandlers(b: Booking)` maps `getDisplayState(b)` to right/left handlers:
  - **requested** → right: `confirm`, left: `cancel_requested`
  - **auto_played** → right: `no_show`
  - **no_show** → right: `undo_no_show`
  - **confirmed** → left: `cancel_confirmed`
- Each handler: `await runAction(...)` then `setRefreshKey(k => k+1)`.
- Returns `{ onSwipeRight, onSwipeLeft, rightLabel, leftLabel }`.
- `SwipeableCard` receives these directly as props.

### API call: `runAction` (`src/api/client.ts:183–189`)

- `runAction<T>(model, action, id)` → `call<T>(model, action, { id })`.
- Returns a promise; errors propagate as `ObopApiError`.

## Data model

- `Booking.performer_name: string` — the name shown in the snackbar message.
- `DisplayState` = `BookingState | "auto_played"` — derived by `getDisplayState()`.
- Action names are strings passed to `runAction`: `confirm`, `cancel_requested`, `cancel_confirmed`, `no_show`, `undo_no_show`.

## UI layout

- FAB: `fixed bottom-6 right-4 z-30` — the snackbar must sit above this.
- Content area has `pb-20` bottom padding for FAB clearance.
- No existing snackbar/toast component in `src/components/ui.tsx`.

## Undocumented rules

1. **Refresh pattern**: every action handler calls `setRefreshKey(k => k+1)` to refetch the booking list. The undo flow must preserve this: the API call and the refresh must happen only on commit, not on swipe.
2. **Busy opacity**: `SwipeableCard` already dims to 50% when `busy` is true (during the API call). The undo pending state needs a *different* mechanism since the API call hasn't started yet.
3. **Single-action model**: `useSwipeAction` assumes one action per swipe gesture; there is no queue or pending-action concept.

## Test fixtures

- Existing swipe tests use the legacy `onTouchStart`/`onTouchMove`/`onTouchEnd` aliases.
- Tests mock `runAction` from `../api/client`.

## Conflicts with current best practice

| Observed | Preferred | Clients depend on it? | Decision |
|---|---|---|---|
| Action fires immediately on threshold pass | Deferred with undo window | No external clients (internal UI) | This feature changes it |
