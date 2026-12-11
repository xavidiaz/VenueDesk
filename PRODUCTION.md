# VenueDesk production — rules for working on the app

> Source: the server agent's briefing, 2026-12-11. Local reference.

## Overview

- **App:** xavidiaz/VenueDesk (React + Vite+, branch `master`), live at https://venuedesk.lab.xavidiaz.com. Public, marked noindex.
- **Backend:** OBOP container on the owner's Raspberry Pi, built daily from SpaceCorps/obop `main` for arm64 (`ghcr.io/xavidiaz/obop`). Includes `venue_bookings` and `events` modules from the same commit.
- **Back office** (OBOP admin UI): https://obop-venuedesk.lab.xavidiaz.com. Reachable only from the owner's LAN and tailnet. Log in as `xavidiaz` (the owner has the password) — same four groups as the app.
- **Pi side:** private `nixos-pi` repo. Don't change the Pi; ask the owner.

## Deploying

Push to `master` → live in ~5 minutes. No staging.

Don't change `Dockerfile`, `deploy/nginx.conf.template` or `.github/workflows/`.

OBOP updates itself daily from upstream. If production breaks without a VenueDesk change, check recent SpaceCorps/obop commits first.

## API proxy rules

Only `POST /api/<model>/<command>` forwarded, where model starts with `venue_bookings_` or `events_`. Everything else gets 403:
- GET requests, `/api/meta`, `/api/commands`, `/api/openapi.json`
- `/api/auth/*` (closed: shared session, a logout ends it for everyone)
- Other modules' models

The local Vite proxy forwards everything — a call can work locally and fail live.

Keep paths relative (`/api/...`), keep `VITE_OBOP_URL` and `VITE_OBOP_TOKEN` empty in production. The proxy adds the token. Never put a token or credentials in the app. Body cap: 64 KB.

New BrowserRouter routes work without server changes (nginx falls back to `index.html`).

## Who the app is in production

One OBOP person account `venuedesk` with exactly four groups:
- `venue_bookings.booker`
- `venue_bookings.manager`
- `events.door`
- `events.manager`

Not `dev-admin`, not an agent token. Consequences:
- Sees attendee names in clear (no D40 masking)
- Deletes run directly (no `approval_required`)
- No admin commands, no module install, no user management

Locally, test with a user that has only those four groups. `dev-admin` can do more than production.

Don't build login, logout or user handling. No per-visitor identity.

Session renews every ~6 hours (brief blip). A failed request then is expected.

## Data

OBOP runs in memory. Resets to demo data:
- At 04:00 every night
- On each new OBOP image deploy
- When the owner resets by hand

Nothing entered is permanent.

Demo data (created by Pi's `venuedesk/setup.sh` in nixos-pi, dated relative to today):
- 3 stages, 5 bookings (requested, confirmed, played)
- 2 categories, 2 spaces, 3 events (two announced, one draft), 11 attendees

If the app needs new required fields or different demo data, ask the owner — the seed changes on the Pi side.

## Checking changes in OBOP

Open the back office at https://obop-venuedesk.lab.xavidiaz.com (owner's LAN/tailnet):
- Record history shows who changed what: `venuedesk` = through the app, `xavidiaz` = through the back office.
- Data resets nightly — check the same day.

## Resetting (owner runs over SSH)

- `sudo venuedesk-reset demo` — fresh instance with demo data.
- `sudo venuedesk-reset empty` — fresh instance with no bookings or events (test empty states). Next reset brings demo data back.
- Takes 10–15 seconds; app reconnects by itself. Ask the owner if you need a reset.
