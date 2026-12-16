# VB-3: Login screen (dev-only auth gate)

- **Module:** Common (all modules)
- **Spec:** [SPEC.md §2.2](../SPEC.md#22-local-development)
- **Issue:** [#1](https://github.com/xavidiaz/VenueDesk/issues/1)
- **Branch:** `1-local-dev-login`
- **Priority:** High — blocks local testing with real accounts

## Story

**As a** developer testing VenueDesk against a real OBOP instance (without `--dev-auth`),
**I want** a login screen that accepts username and password,
**so that** I can authenticate and use the app without fixed tokens.

## Acceptance criteria

1. When `VITE_OBOP_TOKEN` is empty and no session exists, the app shows a login form instead of the main UI. No other route is accessible.
2. The form calls `POST /api/auth/login` with `{ username, password }`. On success, the token is stored in memory and used as `Authorization: Bearer <token>` for all API calls.
3. On auth failure, the form shows an error message.
4. A Sign out button clears the token and returns to the login screen.
5. If `VITE_OBOP_TOKEN` is set (e.g. `dev-admin` with `--dev-auth`), the login screen is skipped — existing behaviour preserved.
6. Production is unaffected: the proxy injects the token and `/api/auth/*` is blocked.

## Affected files

- `src/auth/AuthContext.tsx` (new)
- `src/auth/LoginScreen.tsx` (new)
- `src/api/client.ts` (add `setSessionToken`)
- `src/main.tsx` (wrap in AuthProvider, gate on token)
- `src/Layout.tsx` (add Sign out button)
- `.env` (clear `VITE_OBOP_TOKEN` default)

## Notes

Token is stored in memory only (not localStorage, not cookies). Page refresh requires re-login. MFA is not supported — if the server responds with `mfa_required: true`, the form shows an error.
