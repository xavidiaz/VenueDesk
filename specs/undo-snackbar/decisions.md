# Decisions: Undo Snackbar (VB-15)

## D-001 – Same card swiped again while pending: ignore
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Decision:** If the user swipes the same card that is already pending, ignore the gesture.
- **Affects:** EC-001

## D-002 – Commit failure: show error, restore card
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Decision:** If the commit API call fails, show the error briefly in the snackbar (red/error styling), restore the card to full opacity. No auto-retry.
- **Affects:** EC-002

## D-003 – Navigate away: commit immediately
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Decision:** If the user navigates away while an action is pending, commit it immediately (fire API).
- **Affects:** EC-003

## D-004 – Pull-to-refresh: commit first, then refresh
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Decision:** If the user pulls to refresh while an action is pending, commit the pending action first, then refresh.
- **Affects:** EC-004

## D-005 – Snackbar labels match swipe strip labels
- **Date:** 2026-12-29
- **Decided by:** Javier (product owner)
- **Decision:** Snackbar text uses the same labels as the swipe strips: "Confirm", "Cancel", "No-show", "Undo". Format: `"<Label> <performer name>"`.
- **Affects:** AC-001, FR-002
