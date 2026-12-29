# Spec: Bookings page

Status: Approved 2026-12-28
Owner (intent): Javier (product owner) · Last updated: 2026-12-28
Related: [decisions](decisions.md) · [brownfield context](brownfield-context.md)

## Problem

The three separate booking routes (`/bookings`, `/bookings/new`, `/bookings/:id`) require full-page navigations that lose list context. The booker needs a single workspace page where they can list, filter, create, view, edit, and manage booking state — all without leaving the page. Client-side validation hints (VB-1, VB-2) and an edit form (VB-4) are missing entirely.

## Scope

| | |
|---|---|
| **In scope** | Single-page bookings view at `/bookings` with list + side panel (D-001); filter tabs (All, Today, Coming up, Requested, Confirmed); stage dropdown filter; create-booking form in side panel; booking detail view in side panel with state actions (confirm, cancel, mark_played); edit-booking form in side panel (VB-4); client-side `ends_after_start` validation hint (VB-1); client-side `no_double_booking` hint (VB-2); removal of `/bookings/new` and `/bookings/:id` routes (D-002) |
| **Out of scope** | Home page quick-action updates (separate task); stage management CRUD; confirm dialogs on destructive actions (known SPEC §4.3 gap, not addressed here); notifications; URL-driven panel state (deep-linking to a specific booking); drag-and-drop scheduling; bulk operations; pagination/infinite scroll; search/text filter; Events module |
| **Actors** | Booker (`venue_bookings.booker` role) |
| **Inputs** | Booking fields: stage_id, performer_name, performer_email, performer_phone, day, start_minute, end_minute, notes. Filter selections (tab, stage). Action triggers (confirm, cancel, mark_played). |
| **Outputs** | Filtered booking list; booking detail view; booking form (new/edit); inline validation hints; server error messages; state transition results |
| **Assumptions** | OBOP API contract unchanged (see [SPEC.md §3.1, §4](../docs/SPEC.md)). All validation rules enforced server-side; client hints are advisory only. No new API endpoints needed. DaisyUI 5 drawer component available or implementable with Tailwind. |

## Glossary

| Term | Definition |
|---|---|
| Side panel | A drawer that slides in from the right edge of the viewport, overlaying or pushing the list. The list remains visible (D-001). Used for detail view, edit form, and new-booking form. |
| Filter tab | A segmented button strip (existing `FilterTabs` component) for quick preset filters. |
| Stage filter | A dropdown or select control that filters the booking list by `stage_id`. Additive to the active filter tab. |
| Overlap (double booking) | Two non-cancelled bookings on the same `(stage_id, day)` whose `(start_minute, end_minute)` ranges intersect — per [SPEC.md §4.4](../docs/SPEC.md#44-validation-rules). |
| Immutable booking | A booking in state `played` or `cancelled`. Cannot be edited or have state actions applied — per [SPEC.md §4.3](../docs/SPEC.md#43-state-flow-booking). |

## Existing behavior to preserve

These contracts come from the brownfield analysis and [SPEC.md §4](../docs/SPEC.md). They must remain unchanged unless a decision explicitly overrides them.

- **BP-001** THE SYSTEM SHALL display booking times as HH:MM, converted from minutes-after-midnight, using the existing `minutesToTime()` utility.
- **BP-002** THE SYSTEM SHALL display booking dates using the existing `formatDate()` utility (locale short format).
- **BP-003** THE SYSTEM SHALL use the existing state badge tones: requested=info, confirmed=warn, played=ok, cancelled=neutral — per [SPEC.md §4.3](../docs/SPEC.md#43-state-flow-booking).
- **BP-004** THE SYSTEM SHALL fetch only active stages for the create/edit form stage dropdown — per [SPEC.md §4.6](../docs/SPEC.md#new-booking).
- **BP-005** THE SYSTEM SHALL default the filter tabs to "Today" (index 1) on page load — per VB-5 AC-1 (supersedes original "Coming up" default).
- **BP-006** THE SYSTEM SHALL sort booking list results by `day asc, start_minute asc`.
- **BP-007** THE SYSTEM SHALL display server error messages to the user as-is — per [SPEC.md §3.6](../docs/SPEC.md#36-conventions).
- **BP-008** THE SYSTEM SHALL use local component state (no global store) — per [SPEC.md §3.6](../docs/SPEC.md#36-conventions).

## Functional requirements

### Layout

- **FR-001** THE SYSTEM SHALL render a single page at route `/bookings` containing a booking list on the left/main area and a side panel on the right (D-001).
- **FR-002** THE SYSTEM SHALL NOT register routes `/bookings/new` or `/bookings/:id` (D-002).

### List and filtering

- **FR-003** THE SYSTEM SHALL show filter tabs: All, Today, Coming up, Requested, Confirmed — with the same filter conditions as the current `BookingsList`.
- **FR-004** THE SYSTEM SHALL show a stage filter control that filters the booking list to a single selected `stage_id`, or shows all stages when no stage is selected.
- **FR-005** THE SYSTEM SHALL apply the stage filter additively to the active filter tab (both conditions are ANDed).
- **FR-006** THE SYSTEM SHALL display each booking in the list as a card showing: performer name, stage name (resolved), date, time range (HH:MM–HH:MM), state badge.
- **FR-007** THE SYSTEM SHALL show an empty state message when no bookings match the active filters.
- **FR-008** THE SYSTEM SHALL re-fetch the booking list when the active filter tab or stage filter changes.
- **FR-009** THE SYSTEM SHALL re-fetch the booking list after a successful create, edit, or state action.

### Side panel — general

- **FR-010** THE SYSTEM SHALL open the side panel when the user clicks a booking in the list (showing detail view) or clicks the "New" button (showing create form).
- **FR-011** THE SYSTEM SHALL close the side panel when the user clicks a close/dismiss control within the panel.
- **FR-012** WHILE the side panel is open, THE SYSTEM SHALL keep the booking list visible (D-001).

### Detail view (in side panel)

- **FR-013** THE SYSTEM SHALL display the selected booking's detail in the side panel: stage name, date, time range, performer name, performer email (if present), performer phone (if present), notes (if present), state badge.
- **FR-014** THE SYSTEM SHALL display state-action buttons per [SPEC.md §4.3](../docs/SPEC.md#43-state-flow-booking): Confirm (requested→confirmed), Cancel (requested→cancelled, confirmed→cancelled). Confirmed bookings past their end time auto-transition to `played` display state (VB-14); no manual "Mark Played" action.
- **FR-015** WHILE a booking is in state `played` or `cancelled`, THE SYSTEM SHALL NOT display state-action buttons or an Edit button — per the immutability guard ([SPEC.md §4.3](../docs/SPEC.md#43-state-flow-booking)).
- **FR-016** WHEN a state action succeeds, THE SYSTEM SHALL refresh the detail view and the booking list with updated data.

### Create form (in side panel)

- **FR-017** THE SYSTEM SHALL display a booking creation form in the side panel with fields: Stage (select, active stages only), Performer name (required), Performer email (optional), Performer phone (optional), Date (required, default today), Start time (required, HH:MM, default "21:00"), End time (required, HH:MM, default "23:00"), Notes (optional).
- **FR-018** WHEN the user submits a valid create form, THE SYSTEM SHALL call `create("venue_bookings_booking", fields)`, close the form, and show the newly created booking's detail in the panel.

### Edit form (in side panel) — VB-4

Per [VB-4 story](../docs/stories/VB-4-edit-booking.md). The story ACs are authoritative.

- **FR-019** WHILE a booking is in state `requested` or `confirmed`, THE SYSTEM SHALL show an "Edit" button in the detail view — per VB-4 AC 1.
- **FR-020** WHEN the user clicks "Edit", THE SYSTEM SHALL show the booking fields in an editable form, pre-filled with current values — per VB-4 AC 2.
- **FR-021** WHEN the user submits the edit form, THE SYSTEM SHALL call `update("venue_bookings_booking", id, { ...changed fields })` — per VB-4 AC 3.
- **FR-022** WHEN the update succeeds, THE SYSTEM SHALL refresh the detail view with updated values — per VB-4 AC 4.
- **FR-023** IF the update fails, THEN THE SYSTEM SHALL display the server error message — per VB-4 AC 5.
- **FR-024** THE SYSTEM SHALL provide a "Cancel" button that returns to the read-only detail view without saving — per VB-4 AC 6.

### Client-side validation — VB-1 (`ends_after_start`)

Per [VB-1 story](../docs/stories/VB-1-ends-after-start-hint.md). The story ACs are authoritative.

- **FR-025** WHEN `end_minute <= start_minute` in the create or edit form, THE SYSTEM SHALL show an inline error on the end time field: "End time must be after start time." — per VB-1 AC 1.
- **FR-026** WHILE the `ends_after_start` validation fails, THE SYSTEM SHALL disable the submit button — per VB-1 AC 2.
- **FR-027** THE SYSTEM SHALL evaluate the `ends_after_start` hint on each change to start or end time, not only on submit — per VB-1 AC 3.
- **FR-028** ~~STRUCK — resolved by D-004.~~ The `ends_after_start` check disables submission (FR-026 wins). The `no_double_booking` hint remains advisory (FR-032).

### Client-side validation — VB-2 (`no_double_booking`)

Per [VB-2 story](../docs/stories/VB-2-no-double-booking-hint.md). The story ACs are authoritative.

- **FR-029** WHEN all four fields (stage, day, start time, end time) have values in the create or edit form, THE SYSTEM SHALL check existing bookings for overlap, debounced 500ms (D-010) — per VB-2 AC 1.
- **FR-030** IF an overlap with a non-cancelled booking is detected, THE SYSTEM SHALL show an inline warning: "This stage is already booked at that time." — per VB-2 AC 2.
- **FR-031** THE SYSTEM SHALL check for overlap by calling `list("venue_bookings_booking", { filter: [stage_id, day, state ≠ cancelled] })` and comparing time ranges client-side — per VB-2 AC 3.
- **FR-032** THE SYSTEM SHALL NOT block submission on the double-booking warning; the server is the authority — per VB-2 AC 4.

### Home page update (D-008)

- **FR-033** WHEN the user clicks "New Booking" on the Home page, THE SYSTEM SHALL navigate to `/bookings?panel=new`, which opens the bookings page with the create panel auto-opened (D-008).

### Panel behavior

- **FR-034** ON MOBILE (<768px), WHEN the side panel is open, THE SYSTEM SHALL render it full-width, hiding the list (D-006). On desktop (≥768px), the list remains visible (D-001).
- **FR-035** WHEN the user clicks outside the side panel (on the list area or backdrop), THE SYSTEM SHALL close the panel (D-007).

### Edit form fields (D-009)

- **FR-036** THE SYSTEM SHALL make all booking fields editable in the edit form: stage_id, performer_name, performer_email, performer_phone, day, start_minute, end_minute, notes (D-009).

### Overlap check timing (D-010)

- **FR-037** THE SYSTEM SHALL trigger the overlap check (FR-029) when all four fields (stage, day, start time, end time) have values, debounced by 500ms after the last change (D-010).

## Edge cases

- **EC-001** WHEN the stage filter is active and the selected stage has no bookings matching the current tab filter, THE SYSTEM SHALL show the empty state.
- **EC-002** WHEN the user opens the edit form and another user changes the booking's state to `played` or `cancelled` before the edit is submitted, THE SYSTEM SHALL display the server error from the failed `update` call (server enforces immutability guard).
- **EC-003** WHEN editing a booking, the `no_double_booking` overlap check SHALL exclude the booking being edited from the overlap comparison (a booking does not conflict with itself).
- **EC-004** WHEN the booking list re-fetches after a state action, IF the currently selected booking no longer matches the active filter, the detail panel MAY remain open showing the updated booking.
- **EC-005** WHEN the stage dropdown in the create/edit form has zero active stages, THE SYSTEM SHALL show the form but the stage select will be empty; submission will fail with a server error (stage_id is required).

## Non-functional requirements

- **NFR-001** THE SYSTEM SHALL use the existing shared UI components (`PageHeader`, `ActionButton`, `FilterTabs`, `StatusBadge`, `Field`, `Empty`) where their interfaces match.
- **NFR-002** THE SYSTEM SHALL use the existing API client functions (`list`, `get`, `create`, `update`, `runAction`) from `src/api/client.ts`.
- **NFR-003** THE SYSTEM SHALL follow existing styling conventions: Tailwind CSS 4, daisyUI 5, card pattern (`card bg-base-100 shadow-sm border border-base-200`).

## Acceptance criteria (EARS)

### Layout and routing

- **AC-001** WHEN the user navigates to `/bookings`, THE SYSTEM SHALL render a page with a booking list and no side panel initially open.
- **AC-002** THE SYSTEM SHALL NOT register routes `/bookings/new` or `/bookings/:id`.

### Filtering

- **AC-003** WHEN the user selects a filter tab (All, Today, Coming up, Requested, Confirmed), THE SYSTEM SHALL re-fetch and display only bookings matching that tab's filter conditions.
- **AC-004** WHEN the user selects a stage from the stage filter, THE SYSTEM SHALL re-fetch and display only bookings matching both the stage filter and the active tab filter.
- **AC-005** WHEN the user clears the stage filter (selects "all stages"), THE SYSTEM SHALL display bookings matching the active tab filter with no stage restriction.

### Side panel

- **AC-006** WHEN the user clicks a booking card in the list, THE SYSTEM SHALL open the side panel showing that booking's detail view.
- **AC-007** WHEN the user clicks the "New" button, THE SYSTEM SHALL open the side panel showing the create-booking form.
- **AC-008** WHILE the side panel is open, THE SYSTEM SHALL keep the booking list visible.
- **AC-009** WHEN the user clicks the panel's close control, THE SYSTEM SHALL close the side panel.

### Create

- **AC-010** WHEN the user fills in all required fields (stage, performer name, date, start time, end time) and submits, THE SYSTEM SHALL create the booking via the API and show the new booking's detail in the panel.
- **AC-011** IF the create call returns an error, THEN THE SYSTEM SHALL display the server error message in the panel.

### Detail and state flow

- **AC-012** WHEN the user views a booking in state `requested`, THE SYSTEM SHALL show "Confirm" and "Cancel" action buttons.
- **AC-013** WHEN the user views a booking in state `confirmed` (not past end time), THE SYSTEM SHALL show "Cancel" action button. Confirmed bookings past their end time display as "Played" (VB-14 auto-play) with no action buttons.
- **AC-014** WHILE a booking is in state `played` or `cancelled`, THE SYSTEM SHALL NOT show any action buttons or an "Edit" button.
- **AC-015** WHEN the user triggers a state action and it succeeds, THE SYSTEM SHALL update the detail view and re-fetch the booking list.

### Edit — wraps VB-4

- **AC-016** WHILE a booking is in state `requested` or `confirmed`, WHEN the user views its detail, THE SYSTEM SHALL show an "Edit" button. *(VB-4 AC 1)*
- **AC-017** WHEN the user clicks "Edit", THE SYSTEM SHALL show the booking's fields in an editable form pre-filled with current values. *(VB-4 AC 2)*
- **AC-018** WHEN the user submits the edit form, THE SYSTEM SHALL call `update("venue_bookings_booking", id, { ...fields })`. *(VB-4 AC 3)*
- **AC-019** WHEN the update succeeds, THE SYSTEM SHALL refresh the detail view with the updated values. *(VB-4 AC 4)*
- **AC-020** IF the update fails, THEN THE SYSTEM SHALL display the server error message. *(VB-4 AC 5)*
- **AC-021** WHEN the user clicks "Cancel" in the edit form, THE SYSTEM SHALL return to the read-only detail view without saving. *(VB-4 AC 6)*

### Client-side validation — wraps VB-1

- **AC-022** WHEN `end_minute <= start_minute` in the create or edit form, THE SYSTEM SHALL show an inline error on the end time field: "End time must be after start time." *(VB-1 AC 1)*
- **AC-023** WHILE the `ends_after_start` validation fails, THE SYSTEM SHALL disable the submit button. *(VB-1 AC 2)*
- **AC-024** THE SYSTEM SHALL evaluate the `ends_after_start` hint on each change to start or end time, not only on submit. *(VB-1 AC 3)*

### Client-side validation — wraps VB-2

- **AC-025** WHEN the user has selected a stage, date, start time, and end time, THE SYSTEM SHALL check for overlapping non-cancelled bookings on that stage and day by fetching from the API and comparing time ranges client-side. *(VB-2 AC 1, 3)*
- **AC-026** IF an overlap is detected, THE SYSTEM SHALL show an inline warning: "This stage is already booked at that time." *(VB-2 AC 2)*
- **AC-027** THE SYSTEM SHALL NOT block submission on the double-booking warning. *(VB-2 AC 4)*

### List refresh

- **AC-028** WHEN a booking is created, edited, or its state is changed, THE SYSTEM SHALL re-fetch the booking list to reflect the update.

## Test outline

| AC | Setup | Action | Expected observable result |
|---|---|---|---|
| AC-001 | Navigate to `/bookings` | Observe | List rendered, no panel open |
| AC-002 | Navigate to `/bookings/new` or `/bookings/123` | Observe | 404 or redirect (route does not exist) |
| AC-003 | Bookings exist in various states | Click "Requested" tab | Only `state=requested` bookings shown |
| AC-004 | Bookings on 2 stages | Select stage A from dropdown | Only stage A bookings shown, respecting active tab |
| AC-006 | Bookings listed | Click a booking card | Side panel opens with that booking's detail |
| AC-007 | List visible | Click "New" button | Side panel opens with empty create form |
| AC-010 | Panel shows create form | Fill required fields, submit | Booking created, detail shown in panel |
| AC-012 | Booking in `requested` state | View detail | "Confirm" and "Cancel" buttons visible |
| AC-014 | Booking in `cancelled` state | View detail | No action or edit buttons |
| AC-016 | Booking in `requested` state | View detail | "Edit" button visible |
| AC-017 | Detail shows "Edit" | Click "Edit" | Form with pre-filled values shown |
| AC-019 | Edit form open | Change performer name, submit | Detail refreshes with new name |
| AC-020 | Edit form open | Cause server error (e.g. invalid data) | Error message displayed |
| AC-022 | Create/edit form | Set end time before start time | Inline error on end field, submit disabled |
| AC-024 | Form, end < start error shown | Change end time to after start | Error disappears, submit enabled |
| AC-025 | Stage X has booking 21:00–23:00 | In form, select stage X, same day, 22:00–23:30 | Warning: "This stage is already booked at that time." |
| AC-027 | Double-booking warning shown | Click submit | Form submits (server decides) |
| AC-028 | List shows bookings | Create a new booking via panel | List refreshes and includes new booking |

## Open questions

All resolved.

1. [x] **VB-1 AC 2 vs AC 4 conflict.** → D-004: Disable submit wins. `ends_after_start` blocks submission.
2. [x] **Stage filter UI.** → D-005: Dropdown/select above or beside the filter tabs.
3. [x] **Panel width and mobile behavior.** → D-006: Full-width on mobile (<768px), hides list.
4. [x] **Panel dismiss.** → D-007: Click outside closes the panel.
5. [x] **Home page "New Booking" quick-action.** → D-008: Navigate to `/bookings?panel=new` (auto-open create panel). Added to scope (FR-033).
6. [x] **Edit form fields.** → D-009: All fields editable including `day`.
7. [x] **Overlap check timing.** → D-010: Fire when all 4 fields present, debounced 500ms.
