# VenueDesk production — what the app runs on

> Source: the server agent's briefing, 2026-12-11. This file is for local
> reference and is not committed (add to .gitignore if needed).

## Key facts

- **URL:** https://venuedesk.lab.xavidiaz.com
- **Deploy:** push to master → live in ~5 minutes. No staging.
- **Don't touch:** Dockerfile, deploy/, .github/workflows/.

## API proxy rules

Only `POST /api/<model>/<command>` is forwarded, and only for models
starting with `venue_bookings_` or `events_`. Everything else gets 403:
- GET requests, `/api/meta`, `/api/commands`, `/api/openapi.json`
- `/api/auth/*` (closed on purpose: shared session)
- Other modules' models
- Request body cap: 64 KB

## Identity

The app runs as one OBOP **person account** (`venuedesk`) with exactly
four groups:
- `venue_bookings.booker`
- `venue_bookings.manager`
- `events.door`
- `events.manager`

**Not** dev-admin, **not** an agent token. Consequences:
- Attendee names visible in clear (no D40 masking)
- Deletes run directly (no approval_required)
- No admin commands, no module install, no user management

**For local testing:** create a user with only those four groups, not
dev-admin.

## Data

- OBOP runs **in memory** — resets to demo data at 04:00 daily and on
  each OBOP image deploy.
- Demo data (created by the Pi's `setup.sh`): 3 stages, 5 bookings in
  various states, 2 categories, 2 spaces, 3 events, 11 attendees,
  dates relative to today.
- Session renews every ~6 hours (brief blip).

## OBOP version

Built daily from SpaceCorps/obop main (not a release). An upstream
change reaches production within a day without a VenueDesk push.
