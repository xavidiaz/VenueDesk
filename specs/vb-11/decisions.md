# Decisions: VB-11 M3 Expressive – Remaining Gaps

Record every decision that changes intent, approves a plan, or resolves an ambiguity. Include rejected alternatives so the same question isn't reopened.

## D-001 – Hero moment applies to Confirm, not Mark Played
- **Date:** 2026-12-30
- **Decided by:** product owner
- **Context:** The original story (section 7) described the hero moment on "Mark as Played". VB-14 introduced auto-played (confirmed + past end time → auto_played), which removed the manual "Mark Played" button.
- **Options considered:** A) Keep hero on a manual played action (no longer exists), B) Move hero to Confirm action, C) Drop the hero moment entirely
- **Decision:** Move the hero moment to the Confirm action — confirming a booking is now the most significant state transition the user performs.
- **Rejected alternatives:** A — the trigger no longer exists; C — loses the M3 "standout moment" guidance.
- **Affects:** AC-007, AC-008, AC-009, AC-010
- **Follow-up:** None

## D-002 – Linear progress supplements skeletons, does not replace them
- **Date:** 2026-12-30
- **Decided by:** product owner
- **Context:** The story says "M3 linear progress instead of/alongside skeletons" (section 6). Skeletons provide spatial layout hints that a thin progress bar cannot.
- **Options considered:** A) Replace skeletons with linear progress, B) Show both
- **Decision:** Show both — the linear progress bar provides motion feedback while skeletons hold the layout.
- **Rejected alternatives:** A — skeletons give a better content-shape preview; removing them degrades perceived performance.
- **Affects:** AC-004, AC-005, AC-006, FR-005
- **Follow-up:** None
