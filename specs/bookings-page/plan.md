# Plan: Bookings page

Status: Draft
Spec: [spec.md](spec.md) · Date: 2026-12-28 · Status: Approved 2026-12-28

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-28 | Draft | Initial plan from approved spec |

## Summary

Replace the three separate booking routes (`/bookings`, `/bookings/new`, `/bookings/:id`) with a
single page at `/bookings`. The page shows a filterable booking list on the left; a side panel
(drawer) slides in from the right for detail view, create form, and edit form. Client-side
validation hints (`ends_after_start`, `no_double_booking`) are added to both create and edit forms.
The Home page "New Booking" quick-action navigates to `/bookings?panel=new`.

## Technical context
- **Stack:** React 19 + TypeScript + Vite, Tailwind CSS 4, daisyUI 5
- **Storage:** None in frontend — all data via OBOP REST API (`POST /api/{model}/{command}`)
- **External dependencies:** OBOP API (unchanged contract), `react-router` for routing
- **Existing code:** `BookingsList.tsx`, `BookingNew.tsx`, `BookingDetail.tsx` are replaced;
  `Home.tsx` gets a one-line URL change; `main.tsx` route table is updated

## Architecture and boundaries

### Page structure

```
/bookings → BookingsPage (new)
├── PageHeader  (existing, with "+ New" button)
├── Stage filter dropdown  (new, above filter tabs)
├── FilterTabs  (existing)
├── Booking list cards  (adapted from BookingsList)
└── SidePanel  (new, slides from right)
    ├── BookingDetail panel content  (new, adapted from old BookingDetail)
    │   └── State-action buttons + Edit button
    └── BookingForm  (new, shared create/edit)
        ├── ends_after_start validation (useOverlapCheck hook)
        └── no_double_booking warning (useOverlapCheck hook)
```

### Component ownership

| Component | Owns | File |
|---|---|---|
| `BookingsPage` | List state, filter state, panel open/close, selected booking, `?panel=new` URL param, list refetch trigger | `src/pages/BookingsPage.tsx` (new) |
| `SidePanel` | Slide-in/out animation, click-outside dismiss, responsive full-width on mobile | `src/components/SidePanel.tsx` (new) |
| `BookingForm` | Form field state, submit (create or update), `ends_after_start` + `no_double_booking` validation | `src/components/BookingForm.tsx` (new) |
| `BookingDetailPanel` | Read-only detail display, state-action buttons, edit toggle | `src/components/BookingDetailPanel.tsx` (new) |
| `useOverlapCheck` | Debounced 500ms API call for overlap, overlap warning state | `src/hooks/useOverlapCheck.ts` (new) |

### Data flow

1. **Stages:** `BookingsPage` fetches all stages once on mount (`list("venue_bookings_stage")`,
   no filter — includes inactive for display of old bookings). Builds a `Map<id, name>` passed
   down for display. The form receives a separate filtered list (active-only) for the stage
   select dropdown — derived from the same fetch by filtering client-side.
2. **Bookings list:** Fetched on mount and re-fetched when filter tab or stage filter changes,
   and after any successful create/edit/state-action. A `refreshKey` counter triggers re-fetch.
3. **Detail:** When a booking card is clicked, `BookingsPage` sets `selectedBookingId`. The
   `BookingDetailPanel` receives the full booking object (looked up from the list data) plus
   the stage name from the stages map. No separate `get` call needed — the list already has
   full booking data. After a state action, the list re-fetches and the panel gets fresh data.
4. **Create/Edit:** `BookingForm` receives an optional `booking` prop. If present → edit mode
   (pre-fill fields, submit calls `update`); if absent → create mode (defaults, submit calls
   `create`). On success, calls `onSaved(booking)` callback — `BookingsPage` triggers list
   re-fetch, sets the returned booking as selected (showing detail panel).
5. **`?panel=new`:** `BookingsPage` reads `searchParams` on mount. If `panel=new`, opens the
   panel in create mode and clears the param from the URL (via `replace`).

### Shared code consolidation

1. **`timeToMinutes`:** Move from inline in `BookingNew.tsx` to `src/utils/time.ts`. Both
   create and edit forms need it.
2. **`BOOKING_STATE_TONES`:** Extract the `{requested: "info", confirmed: "warn", played: "ok",
   cancelled: "neutral"}` map to a named export in `src/utils/booking.ts` (new). Remove
   duplicates from `BookingsList.tsx`, `BookingDetail.tsx`, `Home.tsx`.

### File plan

| Action | File | Reason |
|---|---|---|
| **Create** | `src/pages/BookingsPage.tsx` | Main single-page component |
| **Create** | `src/components/SidePanel.tsx` | Reusable slide-in drawer |
| **Create** | `src/components/BookingForm.tsx` | Shared create/edit form with validation |
| **Create** | `src/components/BookingDetailPanel.tsx` | Detail view for side panel |
| **Create** | `src/hooks/useOverlapCheck.ts` | Double-booking overlap check hook |
| **Create** | `src/utils/booking.ts` | `BOOKING_STATE_TONES` constant |
| **Modify** | `src/utils/time.ts` | Add `timeToMinutes` |
| **Modify** | `src/main.tsx` | Replace 3 booking routes with 1; remove old imports |
| **Modify** | `src/pages/Home.tsx` | Change "New Booking" nav target to `/bookings?panel=new`; use shared `BOOKING_STATE_TONES` |
| **Delete** | `src/pages/BookingsList.tsx` | Replaced by `BookingsPage` |
| **Delete** | `src/pages/BookingNew.tsx` | Merged into `BookingForm` |
| **Delete** | `src/pages/BookingDetail.tsx` | Merged into `BookingDetailPanel` |

### Layout container change

The existing `Layout.tsx` wraps page content in `max-w-4xl mx-auto`. The bookings page needs
a wider layout to accommodate the list + side panel. Approach: `BookingsPage` uses negative
margins or breaks out of `max-w-4xl` using a wrapper class, OR the `Layout` max-width is kept
and the side panel overlays from the viewport edge (fixed/absolute positioning). The overlay
approach (panel is `fixed right-0`) is simpler and matches D-001 (list stays visible behind
the panel) — the panel overlays the page content, not a sibling flex column.

**Decision: The side panel is `fixed` positioned at the right viewport edge, overlaying page
content. This avoids changing `Layout.tsx` and matches overlay/drawer semantics.**

## Risks

| Risk | Mitigation |
|---|---|
| Panel click-outside conflicts with booking card clicks | Panel uses a backdrop layer; clicks on the backdrop close the panel. Card clicks set selected booking, which re-opens/changes panel content. |
| Overlap check API call on every keystroke despite debounce | 500ms debounce + guard requiring all 4 fields present before firing. Cancel in-flight requests on new debounce. |
| List re-fetch after create may not include the new booking if filters exclude it | After create, show the new booking's detail in the panel regardless (FR-018). The list re-fetches with current filters — if the new booking doesn't match, that's correct per EC-004. |
| Mobile full-width panel may lose scroll position on the list | Panel opens over the list; list scroll position preserved in DOM underneath. On close, list is already there. |
| `update` API function exists but is untested in this codebase | Function signature matches OBOP contract (`call(model, "update", {id, ...fields})`). No client-side risk. |

## Test strategy

- **Unit (pure logic):** `timeToMinutes` conversion, `ends_after_start` validation logic,
  overlap range intersection logic, `BOOKING_STATE_TONES` correctness.
- **Component (Vitest + Testing Library):** `BookingForm` renders fields, disables submit when
  `end <= start`, shows overlap warning; `BookingDetailPanel` shows correct action buttons per
  state; `SidePanel` renders children, calls `onClose` on backdrop click; `BookingsPage`
  integration — stage filter + tab filter interaction, `?panel=new` auto-open.
- **Regression:** Routes `/bookings/new` and `/bookings/:id` must not resolve. Home page "New
  Booking" navigates to `/bookings?panel=new`.
- **Fixed inputs:** Use deterministic stage/booking data in test fixtures. `today()` can be
  mocked for filter tests.

## Traceability

| AC | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|
| AC-001 | T-005 | `BookingsPage renders list with no panel open` | | Todo |
| AC-002 | T-007 | `old booking routes are not registered` | | Todo |
| AC-003 | T-005 | `filter tab changes re-fetch bookings` | | Todo |
| AC-004 | T-005 | `stage filter restricts bookings to selected stage` | | Todo |
| AC-005 | T-005 | `clearing stage filter shows all stages` | | Todo |
| AC-006 | T-005, T-006 | `clicking booking card opens detail panel` | | Todo |
| AC-007 | T-005 | `clicking New button opens create form panel` | | Todo |
| AC-008 | T-004 | `side panel keeps list visible on desktop` | | Todo |
| AC-009 | T-004 | `panel close control closes panel` | | Todo |
| AC-010 | T-005, T-003 | `submitting create form creates booking and shows detail` | | Todo |
| AC-011 | T-003 | `create error displays server error message` | | Todo |
| AC-012 | T-006 | `requested booking shows Confirm and Cancel buttons` | | Todo |
| AC-013 | T-006 | `confirmed booking shows Mark Played and Cancel buttons` | | Todo |
| AC-014 | T-006 | `played/cancelled booking shows no action or edit buttons` | | Todo |
| AC-015 | T-006, T-005 | `state action refreshes detail and list` | | Todo |
| AC-016 | T-006 | `requested/confirmed booking shows Edit button` | | Todo |
| AC-017 | T-006, T-003 | `clicking Edit shows pre-filled form` | | Todo |
| AC-018 | T-003 | `edit form submits update call` | | Todo |
| AC-019 | T-003, T-005 | `successful edit refreshes detail view` | | Todo |
| AC-020 | T-003 | `failed edit displays server error` | | Todo |
| AC-021 | T-003 | `cancel in edit form returns to detail without saving` | | Todo |
| AC-022 | T-003 | `end <= start shows inline error on end field` | | Todo |
| AC-023 | T-003 | `submit disabled while ends_after_start fails` | | Todo |
| AC-024 | T-003 | `ends_after_start evaluated on each time change` | | Todo |
| AC-025 | T-002 | `overlap check fires when all 4 fields present` | | Todo |
| AC-026 | T-002, T-003 | `overlap detected shows inline warning` | | Todo |
| AC-027 | T-003 | `submit not blocked by overlap warning` | | Todo |
| AC-028 | T-005 | `list re-fetches after create, edit, or state action` | | Todo |

## Review checklist
- [x] Nothing missing from the spec
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test
