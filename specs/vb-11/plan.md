# Plan: VB-11 M3 Expressive – Remaining Gaps

Status: Approved 2026-12-30
Spec: [spec.md](spec.md) · Date: 2026-12-30

## History
| Date | Status | Reason / decision |
|---|---|---|
| 2026-12-30 | Draft | Initial plan |

## Summary

Four independent CSS/class-level fixes to close the remaining gaps between the M3 Expressive
story and the live code: card corner radius, tabular-nums on times, a linear progress bar
during loading, and a hero moment animation on Confirm. All changes are pure CSS/Tailwind
with no new dependencies.

## Technical context
- Stack: React 19 + Tailwind 4 + daisyUI 5, Vite
- Key files: `src/pages/BookingsPage.tsx` (card rendering, loading state), `src/components/ui.tsx` (SkeletonList, StatusBadge), `src/components/SwipeableCard.tsx` (wrapper), `src/index.css` (keyframes, animations)
- Testing: Vitest + jsdom; existing test files for BookingsPage, ui, SwipeableCard

## Architecture and boundaries

All four gaps are independent and touch a small surface:

| Gap | Files touched |
|---|---|
| 1 – Corner radius | `BookingsPage.tsx` (card classes), `index.css` (`.swipe-card-wrapper`, `.swipe-strip` border-radius) |
| 2 – Tabular nums | `BookingsPage.tsx` (time text element class) |
| 3 – Linear progress | `BookingsPage.tsx` (loading branch), `ui.tsx` (new `LinearProgress` component), `index.css` (keyframe) |
| 4 – Hero moment | `BookingsPage.tsx` (confirm action success callback), `SwipeableCard.tsx` (accept animation class prop), `ui.tsx` (`StatusBadge` accept animation prop), `index.css` (rename `played-pulse` → `confirm-glow`, add `badge-spring-morph` keyframe) |

**Boundaries:**
- No changes to API client, hooks (except possibly passing animation state), data types, or routing.
- `SkeletonList`/`SkeletonCard` are untouched (EP-001, FR-005).
- Existing animations unchanged (EP-003).

## Risks
| Risk | Mitigation |
|---|---|
| `.swipe-card-wrapper` border-radius change breaks swipe strip alignment | Update `.swipe-strip` border-radius to match; both use the same value already (1.5rem → Tailwind 3xl = 1.5rem = 24px). Verify visually. |
| Hero animation class persists and interferes with subsequent swipes | Use CSS `animation-fill-mode: none` (default) so the class can be removed after animationend or a timeout; fire-and-forget per EC-003. |
| StatusBadge currently always applies `animate-badge-bounce`; adding conditional spring-morph may conflict | The spring-morph replaces badge-bounce only on confirm; pass a prop to control which animation class is applied. |

## Test strategy
- **Unit (jsdom/Vitest):** Assert CSS classes and DOM presence. No computed-style animation testing needed — class presence is the observable.
- **Regression:** Existing `BookingsPage.test.tsx`, `ui.test.tsx`, `SwipeableCard.test.tsx` must stay green.
- **Fixed inputs:** Mock API responses for loading/success/error states (already established pattern in `BookingsPage.test.tsx`).

## Traceability
| AC | Task | Test(s) | Evidence | Status |
|---|---|---|---|---|
| AC-001 | T-001 | `card renders with rounded-3xl` | Test output | Todo |
| AC-002 | T-001 | `swipe wrapper has matching border-radius` | Test output | Todo |
| AC-003 | T-002 | `time range has tabular-nums` | Test output | Todo |
| AC-004 | T-003 | `linear progress visible during loading` | Test output | Todo |
| AC-005 | T-003 | `linear progress removed after loading` | Test output | Todo |
| AC-006 | T-003 | `skeleton list visible during loading` | Test output | Todo |
| AC-007 | T-004 | `confirm success applies confirm-glow to card` | Test output | Todo |
| AC-008 | T-004 | `confirm success applies spring-morph to badge` | Test output | Todo |
| AC-009 | T-004 | `confirm failure does not apply animation` | Test output | Todo |
| AC-010 | T-004 | `hero animation duration ≤ 600ms` (CSS inspection) | Test output | Todo |

## Review checklist
- [x] Nothing missing from the spec
- [x] Nothing invented beyond the spec
- [x] No conflict with out-of-scope items
- [x] Every AC is observable and has a test
