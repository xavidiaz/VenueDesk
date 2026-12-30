# Decisions: VB-10 — Loading states and progressive UX

## D-001 – Scope reduction: only AC-2 remains

- **Date:** 2026-12-30
- **Decided by:** product owner (audit review)
- **Context:** An audit of VB-10's 15 story ACs found all except AC-2 (button loading state) are done or not applicable.
- **Decision:** This spec covers only the button loading indicator gap. No other ACs need work.
- **Affects:** spec.md scope

## D-002 – Stretch items and N/A items skipped

- **Date:** 2026-12-30
- **Decided by:** product owner (audit review)
- **Context:** The story marks AC-7 (pull-to-refresh), AC-10 (offline indicator), and AC-15 (optimistic updates) as stretch. AC-11 (fallback avatars) is N/A because the app has no images.
- **Decision:** These four ACs are excluded from the remaining VB-10 work. They can be revisited in a future story if needed.
- **Rejected alternatives:** Implementing them now — low value relative to effort; no user-facing need.
- **Affects:** spec.md scope table

## D-003 – Use daisyUI loading classes for spinner

- **Date:** 2026-12-30
- **Decided by:** developers
- **Context:** The project already uses daisyUI throughout. Options: (A) daisyUI `loading loading-spinner` classes, (B) custom SVG spinner, (C) text-only "Loading…".
- **Decision:** Option A — daisyUI's built-in loading spinner classes. Consistent with the existing design system, zero custom CSS.
- **Rejected alternatives:** B — unnecessary complexity; C — less clear visual feedback.
- **Affects:** spec.md NFR-001, NFR-002
