# UX-2: Session expiry handling

- **Module:** Common
- **Spec:** [SPEC.md §2](../SPEC.md#2-authentication-and-access-gate)
- **Priority:** High
- **Issue:** [#13](https://github.com/xavidiaz/VenueDesk/issues/13)

## Story

**As a** user whose session has expired,
**I want** to be redirected to the login screen with a message,
**so that** I know my session ended and can sign in again.

## Acceptance criteria

1. When any API call returns HTTP 401, the app clears the session token and redirects to the login screen.
2. The login screen shows a message: "Your session has expired. Please sign in again."
3. This applies to all API calls, not just specific pages.
4. In production (where the proxy injects the token), a 401 from the proxy is handled the same way — the user sees an error page since there is no login screen.

## Implementation notes

The API client (`src/api/client.ts`) is the right place to intercept 401 responses. The `post()` function already checks `res.ok` — a 401 check before the error throw can trigger the logout.

## Affected files

- `src/api/client.ts` (intercept 401)
- `src/auth/AuthContext.tsx` (expose logout + expiry message)
- `src/auth/LoginScreen.tsx` (show expiry message)
