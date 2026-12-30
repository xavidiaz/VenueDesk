# Spec: Auto-played, no-show, and undo actions (VB-14)

Status: Approved 2026-12-30
Owner (intent): product · Last updated: 2026-12-30
Related: [decisions](decisions.md) · [story](../../docs/stories/VB-14-auto-played-no-show.md) · [bookings-page spec](../bookings-page/spec.md) · [undo-snackbar spec](../undo-snackbar/spec.md)

## Problem

Venue bookers shouldn't have to manually mark every booking as played. Confirmed bookings past their end time should automatically appear as "Played." The booker needs to mark no-shows, and to undo no-shows, played marks, and cancellations when mistakes happen.

## Scope

| | |
|---|---|
| **In scope** | Auto-played display derivation; swipe-right `no_show` on auto-played; swipe-right `undo_no_show` on no-show; swipe-right `undo_played` on real `played` state; swipe-right `undo_cancel` on `cancelled` state; detail panel buttons for all above actions; all actions go through the undo snackbar (VB-15) |
| **Out of scope** | Surfacing `mark_played` in the UI (D-VB14-001); changing backend state machine; changing swipe threshold or gesture; swipe-left actions on `played`/`cancelled`/`no_show`; re-cancelling after undo_cancel (use the existing cancel flow); notifications |
| **Actors** | Venue booker (single user, touch or mouse) |
| **Inputs** | Swipe gestures on booking cards; tap on detail panel action buttons |
| **Outputs** | Display state badges; state transitions via API; undo snackbar for all actions |
| **Assumptions** | Backend is obop ≥ 0.3.0 with `undo_played` and `undo_cancel` actions available (SpaceCorps/obop#437). Time comparison uses the existing `isPast(day, end_minute)` from `src/utils/time.ts`. All swipe actions are deferred through the undo snackbar (VB-15). |

## Glossary

| Term | Definition |
|---|---|
| Auto-played | A booking whose backend state is `confirmed` and whose `day + end_minute` is in the past. Displayed as "Played" in the UI; no backend action is called. |
| Real played | A booking whose backend state is `played` (set via `mark_played` or other means outside VenueDesk). Distinct from auto-played. |
| Display state | The UI-facing state: one of `requested`, `confirmed`, `auto_played`, `played`, `cancelled`, `no_show`. Computed by `getDisplayState()`. |

## Existing behavior to preserve

- **BP-001** `getDisplayState()` SHALL continue to derive `auto_played` from `state === "confirmed" && isPast(day, end_minute)`.
- **BP-002** Swipe right on `auto_played` SHALL trigger `no_show`. Swipe right on `no_show` SHALL trigger `undo_no_show`. (Already implemented.)
- **BP-003** Swipe left on `requested` SHALL trigger `cancel_requested`. Swipe left on `confirmed` SHALL trigger `cancel_confirmed`. (Already implemented.)
- **BP-004** Swipe right on `requested` SHALL trigger `confirm`. (Already implemented.)
- **BP-005** Detail panel buttons for `confirm`, `cancel_requested`, `cancel_confirmed`, `no_show`, `undo_no_show` SHALL continue to work unchanged.
- **BP-006** The `played` display state label SHALL remain "Played" and tone SHALL remain "ok".
- **BP-007** All swipe actions SHALL go through the undo snackbar (VB-15) with 3 s timer.

## Functional requirements

- **FR-001** THE SYSTEM SHALL display a booking with backend state `played` using the "Played" label and "ok" tone.
- **FR-002** THE SYSTEM SHALL offer an `undo_played` action on bookings in the real `played` backend state.
- **FR-003** THE SYSTEM SHALL offer an `undo_cancel` action on bookings in `cancelled` state.
- **FR-004** THE SYSTEM SHALL NOT surface the `mark_played` action anywhere in the UI.

## Edge cases

- **EC-001** A booking in real `played` state (not auto-played) shows "Undo" swipe right, not "No-show."
- **EC-002** After `undo_played`, if the booking's time is past, it appears as auto-played ("Played" badge derived from confirmed + past). If the booking's time is future, it appears as "Confirmed."
- **EC-003** After `undo_cancel`, the booking returns to `confirmed` state. If its time is past, it appears as auto-played.
- **EC-004** There is no swipe-left action on `played`, `cancelled`, or `no_show` states.

## Non-functional requirements

- **NFR-001** The display state derivation (`getDisplayState`) SHALL have no API call overhead — it is computed from the booking's fields in memory.

## Acceptance criteria (EARS)

### Auto-played display (existing — specifying for completeness)

- **AC-001** (state+event) WHILE a booking's backend state is `confirmed`, WHEN `isPast(day, end_minute)` is true, THE SYSTEM SHALL display the booking with the label "Played" and tone "ok".
- **AC-002** (state) WHILE a booking's backend state is `confirmed` AND `isPast(day, end_minute)` is false, THE SYSTEM SHALL display the booking with the label "Confirmed" and tone "warn".

### No-show on auto-played (existing — specifying for completeness)

- **AC-003** (state+event) WHILE a booking's display state is `auto_played`, WHEN the user swipes right, THE SYSTEM SHALL show a "No-show" action strip and, on commit, call `no_show` on the backend.
- **AC-004** (state+event) WHILE a booking's display state is `auto_played`, WHEN the user taps "Mark No-show" in the detail panel, THE SYSTEM SHALL call `no_show` on the backend.

### Undo no-show (existing — specifying for completeness)

- **AC-005** (state+event) WHILE a booking's backend state is `no_show`, WHEN the user swipes right, THE SYSTEM SHALL show an "Undo" action strip and, on commit, call `undo_no_show` on the backend.
- **AC-006** (state+event) WHILE a booking's backend state is `no_show`, WHEN the user taps "Undo No-show" in the detail panel, THE SYSTEM SHALL call `undo_no_show` on the backend.

### Undo played (new)

- **AC-007** (state+event) WHILE a booking's backend state is `played`, WHEN the user swipes right, THE SYSTEM SHALL show an "Undo" action strip and, on commit, call `undo_played` on the backend.
- **AC-008** (state+event) WHILE a booking's backend state is `played`, WHEN the user taps "Undo Played" in the detail panel, THE SYSTEM SHALL call `undo_played` on the backend.
- **AC-009** (event) WHEN `undo_played` succeeds, THE SYSTEM SHALL refresh the booking list and display the booking as `confirmed` (or `auto_played` if past).

### Undo cancel (new)

- **AC-010** (state+event) WHILE a booking's backend state is `cancelled`, WHEN the user swipes right, THE SYSTEM SHALL show an "Undo" action strip and, on commit, call `undo_cancel` on the backend.
- **AC-011** (state+event) WHILE a booking's backend state is `cancelled`, WHEN the user taps "Undo Cancel" in the detail panel, THE SYSTEM SHALL call `undo_cancel` on the backend.
- **AC-012** (event) WHEN `undo_cancel` succeeds, THE SYSTEM SHALL refresh the booking list and display the booking as `confirmed` (or `auto_played` if past).

### Swipe mapping (complete)

- **AC-013** (ubiquitous) THE SYSTEM SHALL map swipe gestures to actions as follows:

  | Display state | Swipe right | Swipe left |
  |---|---|---|
  | `requested` | `confirm` ("Confirm") | `cancel_requested` ("Cancel") |
  | `confirmed` | (none) | `cancel_confirmed` ("Cancel") |
  | `auto_played` | `no_show` ("No-show") | (none) |
  | `played` | `undo_played` ("Undo") | (none) |
  | `no_show` | `undo_no_show` ("Undo") | (none) |
  | `cancelled` | `undo_cancel` ("Undo") | (none) |

### Negative requirements

- **AC-014** (ubiquitous) THE SYSTEM SHALL NOT surface a `mark_played` action in any UI element (swipe, detail panel button, or otherwise).

## Test outline

| AC | Setup | Action | Expected observable result |
|---|---|---|---|
| AC-001 | Booking: state=confirmed, day=yesterday, end_minute=0 | Render card | Label "Played", tone "ok" |
| AC-002 | Booking: state=confirmed, day=tomorrow | Render card | Label "Confirmed", tone "warn" |
| AC-007 | Booking: state=played | Swipe right | "Undo" strip shown; on commit, `undo_played` API call |
| AC-008 | Booking: state=played | Tap "Undo Played" in detail | `undo_played` API call |
| AC-010 | Booking: state=cancelled | Swipe right | "Undo" strip shown; on commit, `undo_cancel` API call |
| AC-011 | Booking: state=cancelled | Tap "Undo Cancel" in detail | `undo_cancel` API call |
| AC-013 | Booking: state=played | Check swipe left | No action (undefined) |
| AC-014 | Any booking state | Search UI for "mark_played" | Not present |

## Open questions

None — all resolved. See [decisions.md](decisions.md).
