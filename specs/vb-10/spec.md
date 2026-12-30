# Spec: VB-10 — Action button loading indicator

Status: Approved 2026-12-30
Owner (intent): product owner · Last updated: 2026-12-30
Related: [decisions](decisions.md) · [story](../../docs/stories/VB-10-loading-ux-polish.md)

## Problem

When a booker taps a state-action button (Confirm, Cancel, Mark No-show, etc.) on a slow connection, the button disables but gives no visual feedback that the action is in progress. The user cannot tell whether the tap registered.

## Prior work — story ACs already done

The VB-10 story contains 15 ACs. All except AC-2 (button loading state) are either done or explicitly excluded:

| Story AC | Topic | Status |
|---|---|---|
| 1 | Skeleton loaders | ✅ Done |
| **2** | **Button loading state** | **Gap — this spec** |
| 3 | Form submit loading | ✅ Done (partial per story, accepted) |
| 4 | Paginated fetch | ✅ Done |
| 5 | Infinite scroll | ✅ Done |
| 6 | End-of-list indicator | ✅ Done |
| 7 | Pull-to-refresh | Stretch — skipped (D-002) |
| 8 | Empty state per filter | ✅ Done |
| 9 | Network error state | ✅ Done |
| 10 | Offline indicator | Stretch — skipped (D-002) |
| 11 | Fallback avatars | N/A — no images (D-002) |
| 12 | Truncation | ✅ Done |
| 13 | Panel transitions | ✅ Done |
| 14 | List transitions | ✅ Done |
| 15 | Optimistic updates | Stretch — skipped (D-002) |

## Scope

| | |
|---|---|
| **In scope** | Add a loading indicator to `ActionButton` when an async action is in flight |
| **Out of scope** | Form submit button (AC-3, already handled); stretch goals (AC-7/10/11/15, see D-002); any new button styles or animations beyond the spinner |
| **Actors** | Booker using the detail panel |
| **Inputs** | `loading` boolean prop on `ActionButton` |
| **Outputs** | Visible spinner inside the button; button remains disabled while loading |
| **Assumptions** | daisyUI's `loading loading-spinner` utility classes are available in the project's Tailwind config |

## Glossary

| Term | Definition |
|---|---|
| Action button | The `ActionButton` component in `src/components/ui.tsx`, used for state-transition actions in `BookingDetailPanel` |
| Busy | The `busy` state in `BookingDetailPanel` that is `true` from the moment `act()` is called until the API response (success or error) |

## Functional requirements

- **FR-001** `ActionButton` SHALL accept an optional `loading` boolean prop.
- **FR-002** WHILE `loading` is true, `ActionButton` SHALL render a spinner element before the button label.
- **FR-003** WHILE `loading` is true, `ActionButton` SHALL be disabled (regardless of the `disabled` prop).
- **FR-004** `BookingDetailPanel` SHALL pass `loading={busy}` to every `ActionButton` that triggers an async action.
- **FR-005** The Edit button (synchronous, no `act()` call) SHALL NOT receive a `loading` prop.

## Edge cases

- **EC-001** When `loading` is false or omitted, the button renders with no spinner (backward compatible).
- **EC-002** When both `loading` and `disabled` are true, the button is disabled with a spinner.
- **EC-003** Rapid taps: since the button is disabled while loading, duplicate actions cannot fire.

## Non-functional requirements

- **NFR-001** The spinner SHALL use daisyUI's built-in `loading loading-spinner` classes — no custom CSS or SVG.
- **NFR-002** Spinner size SHALL match the button size (`loading-xs` for `sm` buttons, `loading-sm` for `md` buttons).

## Acceptance criteria (EARS)

- **AC-1** WHEN a state-action button's async operation is in progress, THE SYSTEM SHALL display a spinner inside the button and disable it.
- **AC-2** WHEN the async operation completes (success or error), THE SYSTEM SHALL remove the spinner and re-enable the button.
- **AC-3** WHEN `loading` is false or omitted, THE SYSTEM SHALL render the button without a spinner (no visual change from current behavior).

## Test outline

| AC | Setup | Action | Expected observable result |
|---|---|---|---|
| AC-1 | Render `ActionButton` with `loading={true}` | Inspect DOM | Button contains an element with class `loading-spinner`; button is disabled |
| AC-2 | Render `BookingDetailPanel`; click Confirm | Wait for `act()` to resolve | Spinner appears during fetch, disappears after; button re-enables |
| AC-3 | Render `ActionButton` with no `loading` prop | Inspect DOM | No spinner element present; button enabled |

## Open questions

None — this is a straightforward UI prop addition.
