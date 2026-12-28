# Tasks: Bookings page

Plan: [plan.md](plan.md) · Statuses: Todo → Done (agent) → Verified (evidence) · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | Shared utilities: `timeToMinutes` in time.ts, `BOOKING_STATE_TONES` in booking.ts | BP-001, BP-003 | – | `npx vitest run src/utils/` | Done | |
| T-002 | `useOverlapCheck` hook: debounced overlap detection | FR-029–FR-032, FR-037, AC-025, AC-026, AC-027, EC-003 | T-001 | `npx vitest run src/hooks/` | Done | |
| T-003 | `BookingForm` component: shared create/edit form with validation | FR-017–FR-028, FR-036, AC-010, AC-011, AC-017–AC-024, AC-026, AC-027, EC-005 | T-001, T-002 | `npx vitest run src/components/BookingForm` | Done | |
| T-004 | `SidePanel` component: drawer from right, click-outside, mobile full-width | FR-010–FR-012, FR-034, FR-035, AC-008, AC-009 | – | `npx vitest run src/components/SidePanel` | Done | Tests deferred: Vitest not yet configured (T-001 in progress) |
| T-005 | `BookingsPage`: list + filters + panel orchestration + `?panel=new` | FR-001, FR-003–FR-009, FR-033, AC-001, AC-003–AC-007, AC-010, AC-015, AC-028, BP-002, BP-005, BP-006, EC-001, EC-004 | T-003, T-004 | `npx vitest run src/pages/BookingsPage` | Done | |
| T-006 | `BookingDetailPanel`: read-only detail + state actions + edit toggle | FR-013–FR-016, FR-019, AC-006, AC-012–AC-016, BP-004, EC-002 | T-001 | `npx vitest run src/components/BookingDetailPanel` | Done | |
| T-007 | Routing and cleanup: update main.tsx, Home.tsx; delete old pages | FR-002, FR-033, AC-002, D-002, D-008 | T-005 | `npx vitest run src/main` | Done | |
| T-008 | Full verification pass | All ACs | T-001–T-007 | `npx vitest run` + manual check | Todo | |

## Task details

### T-001 – Shared utilities

- **Inputs:** `src/utils/time.ts`, `src/pages/BookingNew.tsx` (lines 32–35), `src/pages/BookingsList.tsx` (lines 23–28), `src/pages/BookingDetail.tsx` (lines 8–13), `src/pages/Home.tsx` (lines 8–13), `spec.md` BP-001/BP-003
- **Outcome:**
  1. `timeToMinutes(t: string): number` added to `src/utils/time.ts` — converts `"HH:MM"` → minutes-after-midnight.
  2. New file `src/utils/booking.ts` exporting `BOOKING_STATE_TONES: Record<BookingState, string>` with values `{requested: "info", confirmed: "warn", played: "ok", cancelled: "neutral"}`.
  3. Unit tests for `timeToMinutes` (e.g. `"00:00" → 0`, `"21:30" → 1290`, `"23:59" → 1439`).
  4. Unit test asserting `BOOKING_STATE_TONES` has exactly the four keys with correct values.
- **Covers:** BP-001, BP-003
- **Out of bounds:** Do not modify existing pages yet (they still import their local copies). Callers are updated in T-005/T-006/T-007.
- **Verify:** `npx vitest run src/utils/`

### T-002 – useOverlapCheck hook

- **Inputs:** `spec.md` FR-029–FR-032, FR-037, EC-003, D-010, `src/api/client.ts` (`list` function), `src/api/types.ts` (`Booking`)
- **Outcome:**
  1. New file `src/hooks/useOverlapCheck.ts` exporting `useOverlapCheck(params)`.
  2. Hook accepts: `{ stageId, day, startMinute, endMinute, excludeBookingId? }`.
  3. When all four required fields are present, debounces 500ms, then calls `list("venue_bookings_booking", { filter: [stage_id eq, day eq, state ne cancelled] })`.
  4. Compares returned bookings' `(start_minute, end_minute)` ranges against the form's range client-side. Two ranges overlap when `a.start < b.end && b.start < a.end`.
  5. Excludes booking with `excludeBookingId` from comparison (EC-003 — a booking does not conflict with itself).
  6. Returns `{ overlapping: boolean, checking: boolean }`.
  7. Cancels in-flight debounced calls when inputs change or component unmounts.
  8. Unit tests: overlap range logic (pure function, extracted and testable). Hook tests with mocked API.
- **Covers:** FR-029, FR-030, FR-031, FR-032, FR-037, AC-025, AC-026, AC-027, EC-003
- **Out of bounds:** UI rendering of the warning (that's BookingForm's job in T-003).
- **Verify:** `npx vitest run src/hooks/`

### T-003 – BookingForm component

- **Inputs:** `spec.md` FR-017–FR-028, FR-036, EC-005, D-004, D-009, `src/pages/BookingNew.tsx` (existing form), `src/utils/time.ts` (`timeToMinutes`, `today`), `src/hooks/useOverlapCheck.ts`, `src/api/client.ts` (`create`, `update`), `src/components/ui.tsx` (`Field`, `ActionButton`)
- **Outcome:**
  1. New file `src/components/BookingForm.tsx`.
  2. Props: `{ stages: Stage[], booking?: Booking, onSaved: (b: Booking) => void, onCancel: () => void }`.
  3. If `booking` prop is present → edit mode: pre-fill all fields from `booking`, submit calls `update("venue_bookings_booking", booking.id, changedFields)`. If absent → create mode: defaults (day=today, start="21:00", end="23:00", stage=first active), submit calls `create(...)`.
  4. All 8 fields rendered: Stage (select, from `stages` prop), Performer name (required), Performer email, Performer phone, Date, Start time (HH:MM input), End time (HH:MM input), Notes (textarea).
  5. `ends_after_start` validation: when `endMinute <= startMinute`, show inline error "End time must be after start time." on end field, disable submit button. Evaluated on each change to start/end time.
  6. `no_double_booking` warning: use `useOverlapCheck` hook; when `overlapping` is true, show inline warning "This stage is already booked at that time." Does NOT disable submit.
  7. In edit mode, pass `booking.id` as `excludeBookingId` to the overlap hook.
  8. Error display: server errors shown as-is (BP-007).
  9. "Cancel" button returns to detail view (calls `onCancel`).
  10. Tests: form renders all fields; submit disabled when end ≤ start; overlap warning shown; cancel calls onCancel; create mode uses defaults; edit mode pre-fills.
- **Covers:** FR-017, FR-018, FR-020, FR-021, FR-022, FR-023, FR-024, FR-025, FR-026, FR-027, FR-036, AC-010, AC-011, AC-017, AC-018, AC-019, AC-020, AC-021, AC-022, AC-023, AC-024, AC-026, AC-027, EC-005
- **Out of bounds:** Panel open/close (that's BookingsPage). List refresh (parent callback). Stage fetching (parent passes stages).
- **Verify:** `npx vitest run src/components/BookingForm`

### T-004 – SidePanel component

- **Inputs:** `spec.md` FR-010–FR-012, FR-034, FR-035, D-001, D-006, D-007
- **Outcome:**
  1. New file `src/components/SidePanel.tsx`.
  2. Props: `{ open: boolean, onClose: () => void, children: ReactNode }`.
  3. When `open` is true: renders a fixed-position panel sliding in from the right edge of the viewport. Renders a backdrop (semi-transparent or transparent) behind the panel, over the page content.
  4. Click on backdrop calls `onClose` (D-007 / FR-035).
  5. Panel includes a close button (×) in the header area that calls `onClose`.
  6. Desktop (≥768px): panel has a fixed width (e.g. `w-full max-w-md`), list remains visible to the left (D-001 / FR-012).
  7. Mobile (<768px): panel is full-width, hiding the list (D-006 / FR-034).
  8. When `open` is false: panel is not rendered (or hidden).
  9. Tests: renders children when open; does not render when closed; calls onClose on backdrop click; calls onClose on close button click.
- **Covers:** FR-010, FR-011, FR-012, FR-034, FR-035, AC-008, AC-009
- **Out of bounds:** Panel content (detail/form). Animation is nice-to-have, not required by spec.
- **Verify:** `npx vitest run src/components/SidePanel`

### T-005 – BookingsPage: list, filters, panel orchestration

- **Inputs:** `spec.md` FR-001, FR-003–FR-009, FR-033, EC-001, EC-004, BP-002, BP-005, BP-006, D-005, D-008, `src/pages/BookingsList.tsx` (existing list logic), `src/components/SidePanel.tsx`, `src/components/BookingForm.tsx`, `src/components/BookingDetailPanel.tsx`, `src/utils/booking.ts`, `src/api/client.ts`
- **Outcome:**
  1. New file `src/pages/BookingsPage.tsx`.
  2. Renders `PageHeader` with "+ New" button that opens create panel.
  3. Stage filter dropdown above or beside filter tabs. Options: "All stages" + one per stage. Selecting a stage adds `{field: "stage_id", op: "eq", value: stageId}` to the filter conditions. Additive to tab filter (FR-005).
  4. `FilterTabs` with same 5 filters as current `BookingsList`. Default active index = 2 ("Coming up") per BP-005.
  5. Booking cards in a list: performer name, stage name (from stages map), date (formatDate), time range (minutesToTime), state badge (BOOKING_STATE_TONES). Uses existing card pattern.
  6. Empty state when no bookings match (FR-007, EC-001).
  7. Clicking a card sets `selectedBookingId` and opens `SidePanel` with `BookingDetailPanel`.
  8. `SidePanel` wraps either `BookingDetailPanel` or `BookingForm` depending on panel mode (detail/edit/create).
  9. Panel mode state machine: `closed` → `detail` (card click) → `edit` (Edit button in detail) → `detail` (save/cancel); `closed` → `create` (New button) → `detail` (save) or `closed` (cancel).
  10. `?panel=new` on mount: read `searchParams`, if `panel=new` open create form, replace URL to `/bookings` (clear param).
  11. Fetches all stages once on mount. Derives active-stages list (for form dropdown) by filtering `active === true`.
  12. `refreshKey` counter: incremented after create, edit, or state action success. Booking list `useEffect` depends on it plus the active filter tab and stage filter value.
  13. Order: `[{field: "day", dir: "asc"}, {field: "start_minute", dir: "asc"}]` per BP-006.
  14. Tests: renders list; filter tab changes work; stage filter works; New button opens create panel; card click opens detail panel; ?panel=new auto-opens; list re-fetches after mutations.
- **Covers:** FR-001, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-033, AC-001, AC-003, AC-004, AC-005, AC-006, AC-007, AC-010 (wiring), AC-015 (wiring), AC-028, BP-002, BP-005, BP-006, EC-001, EC-004
- **Out of bounds:** Detail panel content (T-006). Form content (T-003). Panel mechanics (T-004).
- **Verify:** `npx vitest run src/pages/BookingsPage`

### T-006 – BookingDetailPanel: detail view, state actions, edit toggle

- **Inputs:** `spec.md` FR-013–FR-016, FR-019, EC-002, `src/pages/BookingDetail.tsx` (existing detail logic), `src/api/client.ts` (`runAction`), `src/utils/booking.ts`, `src/utils/time.ts`, `src/components/ui.tsx`
- **Outcome:**
  1. New file `src/components/BookingDetailPanel.tsx`.
  2. Props: `{ booking: Booking, stageName: string, onStateChanged: () => void, onEdit: () => void }`.
  3. Displays: stage name, date (formatDate), time range (minutesToTime), performer name, performer email (if present), performer phone (if present), notes (if present), state badge (BOOKING_STATE_TONES).
  4. State-action buttons per booking state:
     - `requested` → "Confirm" (`confirm`) + "Cancel" (`cancel_requested`)
     - `confirmed` → "Mark Played" (`mark_played`) + "Cancel" (`cancel_confirmed`)
     - `played` / `cancelled` → no action buttons, no Edit button (FR-015 / AC-014)
  5. "Edit" button shown when state is `requested` or `confirmed` (FR-019 / AC-016). Clicking calls `onEdit`.
  6. On state action success, calls `onStateChanged` (parent re-fetches list and updates detail).
  7. Server errors displayed as-is (BP-007).
  8. Tests: correct buttons per state; Edit shown/hidden per state; error display.
- **Covers:** FR-013, FR-014, FR-015, FR-016, FR-019, AC-006 (content), AC-012, AC-013, AC-014, AC-015 (action), AC-016, EC-002
- **Out of bounds:** Panel open/close (parent). Edit form rendering (parent swaps to BookingForm).
- **Verify:** `npx vitest run src/components/BookingDetailPanel`

### T-007 – Routing and cleanup

- **Inputs:** `src/main.tsx`, `src/pages/Home.tsx`, `src/pages/BookingsList.tsx`, `src/pages/BookingNew.tsx`, `src/pages/BookingDetail.tsx`, `spec.md` FR-002, FR-033, D-002, D-008
- **Outcome:**
  1. `src/main.tsx`: replace 3 booking routes (`bookings`, `bookings/new`, `bookings/:id`) with single `<Route path="bookings" element={<BookingsPage />} />`. Remove imports for `BookingsList`, `BookingNew`, `BookingDetail`. Add import for `BookingsPage`.
  2. `src/pages/Home.tsx`: change "New Booking" quick-action `onClick` from `nav("/bookings/new")` to `nav("/bookings?panel=new")`. Import and use `BOOKING_STATE_TONES` from `src/utils/booking.ts` instead of local `bookingTone` constant.
  3. Delete `src/pages/BookingsList.tsx`.
  4. Delete `src/pages/BookingNew.tsx`.
  5. Delete `src/pages/BookingDetail.tsx`.
  6. Tests: routes `/bookings/new` and `/bookings/:id` do not resolve; `/bookings` renders `BookingsPage`; Home "New Booking" navigates to `/bookings?panel=new`.
- **Covers:** FR-002, FR-033, AC-002, D-002, D-008
- **Out of bounds:** No changes to Events, Door, or Layout routes.
- **Verify:** `npx vitest run src/main`

### T-008 – Full verification pass

- **Inputs:** All previous tasks completed, `spec.md` all ACs
- **Outcome:**
  1. Full test suite passes (`npx vitest run`).
  2. Manual verification: navigate to `/bookings`, exercise all panel modes, verify filters, create/edit/state-action flows, validation hints, mobile responsive behavior, Home page link.
  3. Traceability table in `plan.md` updated with evidence column.
- **Covers:** All ACs (cross-cutting verification)
- **Out of bounds:** No new code — verification only.
- **Verify:** `npx vitest run` + manual walkthrough documented in evidence

## AC → Task traceability

| AC | Task(s) | Covered by test in |
|---|---|---|
| AC-001 | T-005 | `BookingsPage` |
| AC-002 | T-007 | `main.tsx` routing |
| AC-003 | T-005 | `BookingsPage` |
| AC-004 | T-005 | `BookingsPage` |
| AC-005 | T-005 | `BookingsPage` |
| AC-006 | T-005, T-006 | `BookingsPage`, `BookingDetailPanel` |
| AC-007 | T-005 | `BookingsPage` |
| AC-008 | T-004 | `SidePanel` |
| AC-009 | T-004 | `SidePanel` |
| AC-010 | T-003, T-005 | `BookingForm`, `BookingsPage` |
| AC-011 | T-003 | `BookingForm` |
| AC-012 | T-006 | `BookingDetailPanel` |
| AC-013 | T-006 | `BookingDetailPanel` |
| AC-014 | T-006 | `BookingDetailPanel` |
| AC-015 | T-005, T-006 | `BookingsPage`, `BookingDetailPanel` |
| AC-016 | T-006 | `BookingDetailPanel` |
| AC-017 | T-003, T-006 | `BookingForm`, `BookingDetailPanel` |
| AC-018 | T-003 | `BookingForm` |
| AC-019 | T-003, T-005 | `BookingForm`, `BookingsPage` |
| AC-020 | T-003 | `BookingForm` |
| AC-021 | T-003 | `BookingForm` |
| AC-022 | T-003 | `BookingForm` |
| AC-023 | T-003 | `BookingForm` |
| AC-024 | T-003 | `BookingForm` |
| AC-025 | T-002 | `useOverlapCheck` |
| AC-026 | T-002, T-003 | `useOverlapCheck`, `BookingForm` |
| AC-027 | T-003 | `BookingForm` |
| AC-028 | T-005 | `BookingsPage` |
