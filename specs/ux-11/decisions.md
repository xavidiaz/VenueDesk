# Decisions: Auto-refresh booking list on focus

Record every decision that changes intent, approves a plan, or resolves an ambiguity. Include rejected alternatives so the same question isn't reopened.

## D-UX11-001 – Debounce window is 5 seconds
- **Date:** 2026-12-30
- **Decided by:** product owner
- **Decision:** 5-second debounce window. A focus event within 5s of the last fetch completion does not trigger a refetch.

## D-UX11-002 – Focus-refetch does not commit pending undo actions
- **Date:** 2026-12-30
- **Decided by:** product owner
- **Context:** Pull-to-refresh commits pending undo actions before refreshing (D-004). Should focus-refetch do the same?
- **Decision:** No. The undo timer keeps running across tab switches. Only manual pull-to-refresh commits.
- **Reason:** The user may switch tabs mid-undo and expect to come back and still cancel it.
