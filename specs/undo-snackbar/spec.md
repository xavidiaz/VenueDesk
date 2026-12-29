# Spec: Undo snackbar for swipe actions (VB-15)

Status: Approved 2026-12-29
Owner (intent): product · Last updated: 2026-12-29
Related: [brownfield context](brownfield-context.md) · [story](../../docs/stories/VB-15-undo-snackbar.md)

## Problem

Swipe actions on the bookings page fire immediately when the threshold is passed. An accidental swipe confirms, cancels, or marks a booking with no way to undo. Users need a brief grace period to reverse a mistaken swipe before the API call commits.

## Scope

| | |
|---|---|
| **In scope** | Undo snackbar component; pending-action state with 3 s timer; card dimming during pending; immediate-commit on second swipe; wiring all five swipe actions through the undo flow |
| **Out of scope** | Changing the swipe gesture or threshold; multi-action queue (only one pending at a time); undo *after* commit (server-side reversal); notification/sound on commit; animation of the snackbar enter/exit beyond basic show/hide |
| **Actors** | Venue booker (single user, touch or mouse) |
| **Inputs** | Swipe gesture past threshold on a booking card |
| **Outputs** | Snackbar with action label + performer name + Undo button; dimmed card; deferred API commit |
| **Assumptions** | Timer is 3 000 ms (wall clock, not adjustable by user). The snackbar is purely client-side; no server state until commit. |

## Glossary

| Term | Definition |
|---|---|
| Pending action | A swipe that passed the threshold but whose API call has not yet fired; waiting for the 3 s timer or an explicit undo/commit. |
| Commit | Firing the `runAction` API call and refreshing the booking list. |
| Undo | Cancelling the pending action before commit: card restores, snackbar disappears, no API call. |
| Immediate commit | When a second swipe occurs while an action is pending, the pending action commits instantly (no timer) before the new action enters the pending state. |

## Existing behavior to preserve

- **BP-001** The swipe gesture, threshold (0.4), spring-back animation, and directional action strips SHALL continue to work unchanged.
- **BP-002** The five action-to-state mappings (requested→confirm/cancel_requested, auto_played→no_show, no_show→undo_no_show, confirmed→cancel_confirmed) SHALL remain the same.
- **BP-003** `runAction` SHALL remain the sole API call mechanism; the undo flow wraps the timing, not the transport.
- **BP-004** After commit, `setRefreshKey(k => k+1)` (or equivalent) SHALL still trigger a list refetch.

## Functional requirements

- **FR-001** WHEN a swipe passes the threshold, THE SYSTEM SHALL NOT call the API immediately; instead it SHALL enter a pending state for that action.
- **FR-002** THE SYSTEM SHALL display a snackbar showing the action label and the performer's name while an action is pending.
- **FR-003** THE SYSTEM SHALL dim the pending card to ~50 % opacity while the action is pending.
- **FR-004** WHEN the 3 000 ms timer expires without undo, THE SYSTEM SHALL commit the pending action (API call + list refresh).
- **FR-005** WHEN the user taps "Undo" before the timer expires, THE SYSTEM SHALL cancel the pending action, restore the card to full opacity, and dismiss the snackbar. No API call SHALL be made.
- **FR-006** WHILE an action is pending, WHEN the user swipes another card past the threshold, THE SYSTEM SHALL immediately commit the pending action, then start a new 3 000 ms pending state for the new action.
- **FR-007** THE SYSTEM SHALL support at most one pending action at a time.
- **FR-008** THE SYSTEM SHALL position the snackbar above the FAB (bottom ≥ 6 rem).
- **FR-009** THE SYSTEM SHALL NOT alter the swipe gesture mechanics (threshold, spring-back, pointer handling).

## Edge cases

- **EC-001** User swipes the *same* card again while it is pending → ignored (D-001).
- **EC-002** Pending action's API call fails on commit → show error briefly in snackbar (error styling), restore card to full opacity. No retry (D-002).
- **EC-003** User navigates away from the bookings page while an action is pending → commit immediately (D-003).
- **EC-004** User pulls to refresh while an action is pending → commit first, then refresh (D-004).
- **EC-005** Timer fires while the previous immediate-commit API call is still in flight → the new commit should wait for the first to complete (serialize, don't drop).

## Non-functional requirements

- **NFR-001** The 3 000 ms delay SHALL be a named constant, injectable in tests (e.g. via parameter), so tests do not rely on real timers.
- **NFR-002** The snackbar SHALL be rendered outside the scrollable list to stay fixed on screen.

## Acceptance criteria (EARS)

- **AC-001** (event) WHEN a swipe passes the threshold, THE SYSTEM SHALL show a snackbar with text `"<Action> <performer name>"` and an "Undo" button, and SHALL NOT fire the API call.
- **AC-002** (state+event) WHILE a snackbar is visible, WHEN 3 000 ms elapse without user interaction, THE SYSTEM SHALL fire the corresponding `runAction` API call, refresh the booking list, and dismiss the snackbar.
- **AC-003** (state+event) WHILE a snackbar is visible, WHEN the user taps "Undo", THE SYSTEM SHALL dismiss the snackbar, restore the card to full opacity, and NOT fire the API call.
- **AC-004** (state) WHILE an action is pending, THE SYSTEM SHALL render the pending card at ~50 % opacity.
- **AC-005** (state+event) WHILE an action is pending, WHEN the user swipes a different card past the threshold, THE SYSTEM SHALL immediately commit the pending action, then show a new snackbar for the new action with a fresh 3 000 ms timer.
- **AC-006** (ubiquitous) THE SYSTEM SHALL support at most one pending action at a time.
- **AC-007** (ubiquitous) THE SYSTEM SHALL position the snackbar above the FAB (bottom ≥ 6 rem).
- **AC-008** (ubiquitous) All five swipe actions (confirm, cancel_requested, cancel_confirmed, no_show, undo_no_show) SHALL go through the undo snackbar.
- **AC-009** (ubiquitous) THE SYSTEM SHALL preserve existing swipe gesture mechanics (threshold 0.4, spring-back, pointer event handling).

## Test outline

| AC | Setup | Action | Expected observable result |
|---|---|---|---|
| AC-001 | Render booking card (state=requested, performer="Alice") | Swipe right past threshold | Snackbar visible with "Confirm Alice"; `runAction` not called |
| AC-002 | AC-001 state (snackbar visible) | Advance timers by 3 000 ms | `runAction("venue_bookings_booking", "confirm", id)` called; snackbar dismissed; list refreshed |
| AC-003 | AC-001 state (snackbar visible) | Click "Undo" | Snackbar dismissed; card opacity restored; `runAction` not called |
| AC-004 | AC-001 state (snackbar visible) | Inspect pending card | Card element has opacity ~0.5 |
| AC-005 | AC-001 state, second booking (state=confirmed, performer="Bob") | Swipe "Bob" left past threshold | `runAction` called for Alice (confirm); new snackbar shows "Cancel Bob" |
| AC-008 | Bookings with each of the 5 swipeable states | Swipe past threshold for each | Each shows snackbar, none fire API immediately |
| AC-009 | Render booking card | Swipe below threshold, release | Card springs back; no snackbar |

## Open questions

All resolved — see [decisions.md](decisions.md).
