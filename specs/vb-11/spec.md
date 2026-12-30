# Spec: VB-11 M3 Expressive – Remaining Gaps

Status: Approved 2026-12-30
Owner (intent): product owner · Last updated: 2026-12-30
Related: [decisions](decisions.md) · [story](../../docs/stories/VB-11-m3-expressive.md)

## Problem

The M3 Expressive visual upgrade (VB-11) is mostly shipped. Four gaps remain between
the story and the live code: booking cards use the wrong corner radius, time ranges
lack tabular-nums alignment, there is no linear progress indicator, and the hero moment
on Confirm is unimplemented.

## Scope

| | |
|---|---|
| **In scope** | 1. Card corner radius fix 2. Tabular-nums on time ranges 3. M3 linear progress bar 4. Hero moment on Confirm |
| **Out of scope** | Replacing existing skeletons; changing any other M3 work already shipped; hero moment on any action other than Confirm; dynamic Material You theming; navigation changes |
| **Actors** | Venue booker (sole user of the bookings UI) |
| **Inputs** | None (visual-only changes; no new data) |
| **Outputs** | Visual appearance changes on BookingsPage and SkeletonList |
| **Assumptions** | Pure CSS/Tailwind — no new libraries; daisyUI 5 theme tokens; existing M3 CSS custom properties in `index.css` |

## Glossary

| Term | Definition |
|---|---|
| Booking card | The `<SwipeableCard>` element rendered for each booking in both Today (grouped) and All views |
| Hero moment | A one-time animation that fires immediately after a Confirm action succeeds, per M3 Expressive guidance ("one or two standout moments") |
| Linear progress | An M3-style indeterminate horizontal bar shown while data is loading |
| Tabular nums | `font-variant-numeric: tabular-nums` — fixed-width digits so time columns align vertically |

## Existing behavior to preserve

- **EP-001** SkeletonList/SkeletonCard continue to render during loading; the linear progress bar is additive.
- **EP-002** The swipe-card-wrapper's `border-radius` must stay in sync with the card's corner radius.
- **EP-003** All existing M3 animations (card-enter, badge-bounce, fab-press, panel spring slide) are unchanged.
- **EP-004** The `played-pulse` keyframe and `animate-played-pulse` class exist in `index.css` but are currently unused; they may be repurposed or removed by this work (see OQ-3).

## Functional requirements

- **FR-001** Booking cards SHALL use `rounded-3xl` corner radius in both Today (grouped) and All views.
- **FR-002** Time range text (start–end) on booking cards SHALL use tabular-nums so digits align across rows.
- **FR-003** An M3 linear progress bar SHALL appear alongside the existing skeleton cards while bookings are loading.
- **FR-004** When a Confirm action succeeds, the confirmed card SHALL play a hero moment: a brief green glow on the card and a spring-morph animation on the status badge.
- **FR-005** THE SYSTEM SHALL NOT replace or remove the existing skeleton loading indicators.
- **FR-006** THE SYSTEM SHALL NOT add a hero moment to any action other than Confirm.

## Edge cases

- **EC-001** When only one booking is visible, the card still receives `rounded-3xl` and tabular-nums (no group-size dependency).
- **EC-002** If the Confirm action fails (API error), no hero moment fires — the existing error/undo flow handles it.
- **EC-003** If the user navigates away before the hero animation completes, no error or stale state results (animation is fire-and-forget CSS).
- **EC-004** The linear progress bar does not appear on error states, only during active loading.

## Non-functional requirements

- **NFR-001** All new animations use CSS keyframes and Tailwind utilities only — no JS animation libraries.
- **NFR-002** The hero moment animation total duration SHALL NOT exceed 600 ms (perceptible but not blocking).

## Acceptance criteria (EARS)

### Gap 1 — Card corner radius

- **AC-001** THE SYSTEM SHALL render every booking card (Today view and All view) with class `rounded-3xl`.
- **AC-002** THE SYSTEM SHALL render the swipe-card-wrapper with a `border-radius` that matches `rounded-3xl`.

### Gap 2 — Tabular nums

- **AC-003** THE SYSTEM SHALL apply `tabular-nums` (via class or style) to the time-range text element on every booking card.

### Gap 3 — Linear progress

- **AC-004** WHILE bookings are loading, THE SYSTEM SHALL display an M3 linear progress bar (indeterminate) above or below the skeleton list.
- **AC-005** WHEN loading completes (success or error), THE SYSTEM SHALL remove the linear progress bar.
- **AC-006** WHILE bookings are loading, THE SYSTEM SHALL continue to display the existing SkeletonList.

### Gap 4 — Hero moment on Confirm

- **AC-007** WHEN a Confirm action succeeds, THE SYSTEM SHALL apply a green-glow pulse animation to the confirmed booking's card.
- **AC-008** WHEN a Confirm action succeeds, THE SYSTEM SHALL apply a spring-scale morph animation to the status badge as it transitions to the "Confirmed" label.
- **AC-009** IF a Confirm action fails, THEN THE SYSTEM SHALL NOT play the hero moment animation.
- **AC-010** THE SYSTEM SHALL complete the hero moment animation within 600 ms.

## Test outline

| AC | Setup | Action | Expected observable result |
|---|---|---|---|
| AC-001 | Render BookingsPage with bookings | Inspect card element | Card has `rounded-3xl` class |
| AC-002 | Render BookingsPage with bookings | Inspect swipe wrapper | `border-radius` equals the `rounded-3xl` value |
| AC-003 | Render BookingsPage with bookings | Inspect time-range element | Element has `tabular-nums` in class or computed style |
| AC-004 | Render BookingsPage in loading state | Inspect DOM | Linear progress element is present alongside skeletons |
| AC-005 | BookingsPage finishes loading | Inspect DOM | Linear progress element is absent |
| AC-007 | Confirm a booking successfully | Observe card | Green-glow animation class is applied to the card |
| AC-008 | Confirm a booking successfully | Observe badge | Spring-morph animation class is applied to the badge |
| AC-009 | Confirm a booking, API returns error | Observe card | No animation class is applied |

## Resolved questions

- **OQ-1** Use Tailwind's `rounded-3xl` (24px). Close enough to 28px and stays consistent with the design system. — decided 2026-12-30
- **OQ-2** Linear progress bar at the **top of the content area**, directly below the sticky header and above the skeleton list. Per M3 guidelines, linear indicators sit at the top of the region they represent. — decided 2026-12-30
- **OQ-3** Rename the unused `played-pulse` keyframe to `confirm-glow` and adapt it for the Confirm hero moment. — decided 2026-12-30
