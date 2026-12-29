# Decisions: Bookings Page

Record every decision that changes intent, approves a plan, or resolves an ambiguity. Include rejected alternatives so the same question isn't reopened.

## D-001 – Panel style for detail / edit / new
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** Issue #32 says "create a new booking inline or via a form"; need to decide how detail, edit, and new booking views appear within the single-page layout.
- **Options considered:** Side panel (drawer), modal/dialog, inline expansion, below-list section
- **Decision:** Side panel — a drawer slides in from the right; the list stays visible behind it.
- **Rejected alternatives:** Modal (hides list context), inline expansion (disrupts list flow), below-list (less standard).
- **Affects:** All bookings page UI — list, detail, edit, new views.

## D-002 – Remove old separate routes
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** Currently `/bookings`, `/bookings/new`, and `/bookings/:id` are three separate pages. With the single-page design, need to decide what happens to the old routes.
- **Options considered:** Remove them, redirect to `/bookings` with panel open, keep both working.
- **Decision:** Remove old routes — single page at `/bookings` handles everything. No `/bookings/new` or `/bookings/:id` routes.
- **Rejected alternatives:** Redirect (adds complexity for no benefit), keep both (two code paths to maintain).
- **Affects:** `src/main.tsx` routing, `BookingNew.tsx`, `BookingDetail.tsx` (to be removed or merged into new page).

## D-003 – Full SDD process
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** Stories VB-1, VB-2, VB-4 have clear ACs, but the UI redesign is significant.
- **Decision:** Full SDD — spec, plan, tasks, implement, verify.
- **Affects:** Process only.

## D-004 – VB-1 ends_after_start: disable submit
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** VB-1 AC 2 says "disable submit button" but AC 4 says "client hint is advisory." Contradiction.
- **Options considered:** Disable submit (strict), warning only (advisory).
- **Decision:** Disable submit — the `ends_after_start` check blocks submission. Remove the "advisory" language from AC 4 for this rule.
- **Rejected alternatives:** Warning-only (lets obviously invalid data through).
- **Affects:** FR-026, FR-028, AC-023. FR-028 note about conflict is resolved.

## D-005 – Stage filter: dropdown
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** Issue #32 AC 3 says "filter by stage" without specifying control type.
- **Options considered:** Dropdown/select, tab-like buttons, separate filter row.
- **Decision:** Dropdown/select control, positioned above or beside the filter tabs.
- **Rejected alternatives:** Tabs (doesn't scale to many stages), filter row (extra visual weight).
- **Affects:** FR-004, AC-004, AC-005.

## D-006 – Panel full-width on mobile
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** On mobile (<768px), side panel + list don't fit.
- **Options considered:** Full-width panel (hides list), try to show both.
- **Decision:** Panel goes full-width on mobile, hiding the list.
- **Rejected alternatives:** Keep both visible (cramped, unusable).
- **Affects:** FR-012 (list visible — desktop only), AC-008 (desktop only).

## D-007 – Click outside panel closes it
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** How to dismiss the side panel.
- **Options considered:** Click-outside to close, explicit close button only.
- **Decision:** Clicking outside the panel (on the list area or backdrop) closes it.
- **Rejected alternatives:** Explicit-only (extra clicks, less natural).
- **Affects:** FR-011, AC-009.

## D-008 – Home "New Booking" navigates to /bookings?panel=new
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** Home page "New Booking" quick-action currently goes to `/bookings/new`, which is being removed (D-002).
- **Options considered:** Navigate to `/bookings` (no auto-open), `/bookings?panel=new` (auto-open), defer.
- **Decision:** Navigate to `/bookings?panel=new` — auto-opens the create panel.
- **Rejected alternatives:** Plain `/bookings` (extra click needed), defer (broken UX).
- **Affects:** `Home.tsx` quick-action, adds URL-driven panel state for this one case. Add to scope.

## D-009 – All fields editable in edit form (including day)
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** VB-4 says "performer name, contact, time, stage, notes" but doesn't mention `day`.
- **Options considered:** All fields editable, date read-only.
- **Decision:** All fields are editable: stage, performer_name, performer_email, performer_phone, day, start_minute, end_minute, notes.
- **Rejected alternatives:** Read-only date (unnecessary restriction).
- **Affects:** FR-020, AC-017.

## D-010 – Overlap check fires when all 4 fields present, debounced
- **Date:** 2026-12-28
- **Decided by:** Javier (product owner)
- **Context:** VB-2 overlap check requires an API call. When to trigger?
- **Options considered:** All 4 fields present + debounce 500ms, on blur, on submit only.
- **Decision:** Fire when all 4 fields (stage, day, start, end) have values, debounced 500ms.
- **Rejected alternatives:** On blur (misses changes), on submit only (too late for feedback).
- **Affects:** FR-029, AC-025.

## D-011 – VB-14 auto-play replaces manual Mark Played
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Context:** VB-14 introduced auto-play: confirmed bookings past their end time display as "Played" automatically. The manual "Mark Played" action button was removed. Spec AC-013 still referenced it.
- **Decision:** No manual "Mark Played" button. Auto-play handles the transition. Update spec AC-013 and FR-014.
- **Affects:** AC-013, FR-014, T-006.

## D-012 – Default filter tab changed to "Today" (VB-5)
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Context:** VB-5 AC-1 changed the default filter tab from "Coming up" (index 2) to "Today" (index 1). Spec BP-005 was stale.
- **Decision:** Default tab is "Today". Update BP-005.
- **Affects:** BP-005, T-005.
