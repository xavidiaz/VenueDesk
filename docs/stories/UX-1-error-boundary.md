# UX-1: Global error boundary

- **Module:** Common
- **Priority:** High
- **Issue:** [#10](https://github.com/xavidiaz/VenueDesk/issues/10)

## Story

**As a** user,
**I want** the app to show a helpful error page instead of a blank screen when something crashes,
**so that** I can understand what happened and recover.

## Acceptance criteria

1. A React error boundary wraps the entire app (inside `AuthProvider`, outside `BrowserRouter`).
2. When an unhandled error occurs, the boundary renders a friendly error page with:
   - A message: "Something went wrong."
   - A "Reload" button that reloads the page.
   - The error message in a collapsed detail section (for developers).
3. The error boundary does not catch errors in the login screen — a login failure is handled by the login form itself.

## Affected files

- `src/main.tsx` or a new `src/components/ErrorBoundary.tsx`
