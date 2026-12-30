# Decisions: Auto-played, no-show, and undo actions (VB-14)

Record every decision that changes intent, approves a plan, or resolves an ambiguity. Include rejected alternatives so the same question isn't reopened.

## D-VB14-001 – Auto-played over manual mark_played (VB-7 superseded)
- **Date:** 2026-12-30
- **Decided by:** product owner
- **Context:** VB-7 specified a manual "Mark played" quick-action button on confirmed bookings. VB-14 introduced auto-played: confirmed bookings past their end time automatically display as "Played" without user action.
- **Options considered:** (A) Keep manual mark_played alongside auto-played. (B) Replace manual mark_played entirely with auto-played derivation.
- **Decision:** (B) Auto-played replaces manual mark_played. VB-7 is superseded. The backend `played` state and `mark_played` action still exist but VenueDesk does not surface `mark_played` anywhere.
- **Rejected alternatives:** (A) — redundant; if the booking is confirmed and past, it already shows as played. Manual action adds confusion with no benefit.
- **Affects:** VB-7 (superseded), VB-14 story, spec AC-014
- **Follow-up:** None. VB-7 marked superseded in `docs/stories/VB-7-day-of-checkoff.md`.

## D-VB14-002 – undo_played and undo_cancel added to VB-14 scope
- **Date:** 2026-12-30
- **Decided by:** product owner
- **Context:** The backend (obop 0.3.0, SpaceCorps/obop#437) added `undo_played` and `undo_cancel` actions. These were not in the original VB-14 scope (which only covered auto-played, no_show, and undo_no_show).
- **Options considered:** (A) Add undo_played and undo_cancel to VB-14 scope. (B) Create separate stories for each. (C) Defer to a later sprint.
- **Decision:** (A) Add both to VB-14. They follow the same swipe-right "Undo" pattern as undo_no_show, so grouping them is natural and avoids three near-identical specs.
- **Rejected alternatives:** (B) — unnecessary overhead for two actions that mirror the existing undo_no_show pattern. (C) — the backend support is already merged; no reason to defer.
- **Affects:** VB-14 story (updated), spec AC-007–AC-012
- **Follow-up:** None.
