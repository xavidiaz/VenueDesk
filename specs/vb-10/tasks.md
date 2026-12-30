# Tasks: VB-10 — Action button loading indicator

Plan: [plan.md](plan.md) · Statuses: Todo → Done (agent) → Verified (evidence) · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | `ActionButton` accepts `loading` prop, renders spinner, forces disabled | FR-001, FR-002, FR-003, NFR-001, NFR-002, EC-001, EC-002, AC-1, AC-3 | – | `pnpm vitest run src/components/ui.test` | Verified | 5 tests pass |
| T-002 | `BookingDetailPanel` passes `loading={busy}` to action buttons (not Edit) | FR-004, FR-005, AC-1, AC-2, EC-003 | T-001 | `pnpm vitest run src/components/BookingDetailPanel.test` | Verified | 3 tests pass |
| T-003 | Full verification pass | All ACs | T-001, T-002 | `pnpm test` + visual check | Verified | 153 tests pass, audit PASS on all 3 ACs |

## Task details

### T-001 – Add `loading` prop to ActionButton
- **Inputs:** `src/components/ui.tsx` lines 35–63 (current ActionButton), spec FR-001–FR-003, NFR-001–NFR-002
- **Outcome:** `ActionButton` has an optional `loading?: boolean` prop. When true, a `<span class="loading loading-spinner loading-{size}">` appears before children and the button is disabled. Size mapping: `sm` → `loading-xs`, `md` → `loading-sm`. When false/omitted, no change from current behavior.
- **Covers:** FR-001, FR-002, FR-003, NFR-001, NFR-002, EC-001, EC-002, AC-1, AC-3
- **Out of bounds:** BookingDetailPanel changes (T-002); no new CSS or SVG
- **Verify:** New tests in existing or new test file for ActionButton:
  - `ActionButton shows spinner and is disabled when loading={true}`
  - `ActionButton renders without spinner when loading is omitted`
  - `ActionButton uses loading-xs for sm buttons`
  - `ActionButton is disabled when both loading and disabled are true`

### T-002 – Wire `loading={busy}` in BookingDetailPanel
- **Inputs:** `src/components/BookingDetailPanel.tsx`, spec FR-004, FR-005
- **Outcome:** Every `ActionButton` that calls `act()` receives `loading={busy}`. The Edit button (`onClick={onEdit}`) does not receive `loading`.
- **Covers:** FR-004, FR-005, AC-1, AC-2, EC-003
- **Out of bounds:** ActionButton implementation (T-001)
- **Verify:** New/updated tests in `src/components/BookingDetailPanel.test.tsx`:
  - `BookingDetailPanel shows spinner on action buttons during async action`
  - `BookingDetailPanel removes spinner after action completes`
  - `Edit button does not show spinner`

### T-003 – Full verification pass
- **Inputs:** T-001 and T-002 completed
- **Outcome:** All tests pass, existing tests unbroken, traceability table filled with evidence
- **Covers:** All ACs
- **Out of bounds:** No code changes
- **Verify:** `pnpm test` (full suite green)
