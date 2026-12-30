# Tasks: VB-11 M3 Expressive – Remaining Gaps

Plan: [plan.md](plan.md) · Statuses: Todo → Done → Verified · Obsolete

| ID | Outcome | Spec IDs | Depends on | Verification | Status | Evidence |
|---|---|---|---|---|---|---|
| T-001 | Booking cards use `rounded-3xl`; swipe wrapper border-radius matches | AC-001, AC-002, EP-002 | – | `pnpm vitest run BookingsPage.test SwipeableCard.test` | Verified | 2 tests pass |
| T-002 | Time-range text uses tabular-nums | AC-003 | – | `pnpm vitest run BookingsPage.test` | Verified | 1 test pass |
| T-003 | Linear progress bar during loading, removed on complete, skeletons preserved | AC-004, AC-005, AC-006, FR-005, EC-004 | – | `pnpm vitest run BookingsPage.test ui.test` | Verified | 4 tests pass |
| T-004 | Hero moment on Confirm: confirm-glow on card, spring-morph on badge, no animation on failure, ≤ 600 ms | AC-007, AC-008, AC-009, AC-010, FR-006, NFR-001, NFR-002, EP-004 | – | `pnpm vitest run BookingsPage.test ui.test` | Verified | 4 tests pass |
| T-005 | Full verification pass — all tests green, visual spot-check | All ACs | T-001–T-004 | `pnpm vitest run` | Verified | 164 tests pass, audit PASS on all 10 ACs |

## Task details

### T-001 – Card corner radius
- **Inputs:** `src/pages/BookingsPage.tsx`, `src/index.css`, `src/components/SwipeableCard.tsx`
- **Outcome:** Both card render sites in BookingsPage (Today grouped + All view) use `rounded-3xl` instead of `rounded-2xl`. `.swipe-card-wrapper` and `.swipe-strip` in `index.css` use `border-radius` matching `rounded-3xl` (24px = 1.5rem — already the current value, confirm no change needed). Existing tests updated if they assert `rounded-2xl`.
- **Covers:** AC-001, AC-002, EP-002
- **Out of bounds:** SkeletonCard radius (already `rounded-3xl`), surface-container group wrapper
- **Verify:** `pnpm vitest run BookingsPage.test SwipeableCard.test` — test that card element has `rounded-3xl` class; test that `.swipe-card-wrapper` computed `border-radius` matches.
- **Tests to add:** `card renders with rounded-3xl` (in BookingsPage.test), `swipe wrapper border-radius matches rounded-3xl` (in SwipeableCard.test or BookingsPage.test)

### T-002 – Tabular nums on time ranges
- **Inputs:** `src/pages/BookingsPage.tsx`
- **Outcome:** The `<p>` element containing time range text (`start–end`) has `tabular-nums` class (Tailwind: `tabular-nums` utility) in both Today and All views.
- **Covers:** AC-003, EC-001
- **Out of bounds:** Time formatting logic, other text elements
- **Verify:** `pnpm vitest run BookingsPage.test` — test that time range element has `tabular-nums` class.
- **Tests to add:** `time range text has tabular-nums` (in BookingsPage.test)

### T-003 – Linear progress bar during loading
- **Inputs:** `src/pages/BookingsPage.tsx`, `src/components/ui.tsx`, `src/index.css`
- **Outcome:**
  1. New `LinearProgress` component in `ui.tsx`: an indeterminate M3-style horizontal bar (pure CSS animation, no JS libraries). Renders a narrow colored bar with a sliding keyframe.
  2. `BookingsPage.tsx` loading branch renders `<LinearProgress />` above `<SkeletonList />` (below sticky header, top of content area per OQ-2). Removed when `loading` becomes false.
  3. New keyframe `linear-progress` in `index.css`.
  4. `SkeletonList` continues to render during loading (EP-001, FR-005, AC-006).
  5. Progress bar does not appear on error states (EC-004 — already handled: loading=false on error).
- **Covers:** AC-004, AC-005, AC-006, FR-005, EC-004
- **Out of bounds:** Replacing skeletons, changing error/empty states
- **Verify:** `pnpm vitest run BookingsPage.test ui.test` — tests: `linear progress visible during loading`, `linear progress removed after loading completes`, `skeleton list still visible during loading`.
- **Tests to add:** Three tests in BookingsPage.test.tsx covering AC-004/005/006.

### T-004 – Hero moment on Confirm
- **Inputs:** `src/pages/BookingsPage.tsx`, `src/components/SwipeableCard.tsx`, `src/components/ui.tsx`, `src/index.css`, `src/hooks/usePendingAction.ts`
- **Outcome:**
  1. **CSS (`index.css`):** Rename `played-pulse` keyframe → `confirm-glow`; rename `.animate-played-pulse` → `.animate-confirm-glow`. Add `badge-spring-morph` keyframe (spring-scale, e.g. 1→1.3→0.95→1 over ~400 ms) and `.animate-badge-spring-morph` class. Both animations total ≤ 600 ms (NFR-002).
  2. **SwipeableCard:** Accept optional `animationClass` prop; apply it to the inner card `<div>` alongside existing classes.
  3. **StatusBadge (`ui.tsx`):** Accept optional `animate` prop to switch from default `animate-badge-bounce` to a passed class (e.g. `animate-badge-spring-morph`).
  4. **BookingsPage:** Track which booking ID just got confirmed (e.g. `confirmedId` state, cleared after animation via `setTimeout(600)` or `onAnimationEnd`). When rendering a card whose `id === confirmedId`, pass `animationClass="animate-confirm-glow"` to SwipeableCard and `animate="animate-badge-spring-morph"` to StatusBadge.
  5. On confirm failure (AC-009): `confirmedId` is never set (the existing error flow in `usePendingAction` handles this — the success callback that sets `confirmedId` doesn't fire).
  6. Hero moment fires only for Confirm, not other actions (FR-006).
- **Covers:** AC-007, AC-008, AC-009, AC-010, EP-003, EP-004, FR-006, NFR-001, NFR-002
- **Out of bounds:** Changing existing animations, adding animations to other actions
- **Verify:** `pnpm vitest run BookingsPage.test ui.test` — tests: `confirm success applies confirm-glow`, `confirm success applies badge-spring-morph`, `confirm failure no animation`, `confirm-glow duration ≤ 600ms` (assert CSS value).
- **Tests to add:** Four tests (three behavioral in BookingsPage.test, one CSS duration check).

### T-005 – Full verification pass
- **Inputs:** All files touched by T-001–T-004
- **Outcome:** Full test suite green. Visual spot-check in browser confirms all four gaps are closed.
- **Covers:** All ACs
- **Depends on:** T-001, T-002, T-003, T-004
- **Verify:** `pnpm vitest run` (all tests pass)
