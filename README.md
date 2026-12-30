# VenueDesk

End-user client app for venue booking and event management, powered by [OBOP](https://github.com/SpaceCorps/obop) as the backend.

**Live:** https://venuedesk.lab.xavidiaz.com

A pure front end (React + Vite+, static files). OBOP handles data, rules and permissions; VenueDesk calls `POST /api/{model}/{command}` and renders the result.

> **Note:** No login yet — the app runs as a shared admin-like session. Authentication is planned.

## What you can do

### Bookings (`/` or `/bookings`)

The main screen. Manage venue bookings with a mobile-first touch UI:

- **Browse:** filterable list (All, Today, Coming up, Requested, Confirmed), search by performer name, filter by stage. Infinite scroll with pull-to-refresh.
- **Create:** tap the + button to add a booking (performer, stage, day, time). Client-side overlap and time validation.
- **Swipe actions** on each card:

  | Booking state | Swipe right | Swipe left |
  |---|---|---|
  | Requested | Confirm | Cancel |
  | Confirmed | — | Cancel |
  | Played (auto) | No-show | — |
  | No-show | Undo | — |

  Planned (VB-14): undo on played (manual) and cancelled bookings.

- **Undo snackbar:** every swipe action waits 3 seconds before committing — tap "Undo" to reverse it.
- **Detail panel:** tap a card to see full details, edit, or run actions via buttons.
- **Auto-played:** confirmed bookings past their end time automatically display as "Played" — no manual tap needed.

### Events (`/events`)

Create events, view programme and attendee list, announce → done flow.

### Door (`/door`)

Pick an event, search attendees by name, one-tap check-in with live arrival counts.

## OBOP modules

| Module | Package | Models |
|---|---|---|
| Venue Bookings | [`venue_bookings`](https://github.com/SpaceCorps/obop/blob/main/src/packages/venue_bookings.toml) ≥ 0.3.0 | `venue_bookings_stage`, `venue_bookings_booking` |
| Events | [`events`](https://github.com/SpaceCorps/obop/blob/main/src/packages/events.toml) | `events_category`, `events_space`, `events_event`, `events_programme_item`, `events_attendee` |

## Local development

```sh
# 1. In the obop repo (github.com/SpaceCorps/obop):
cargo build
target/debug/obop modules install packages/venue_bookings.toml
target/debug/obop modules install packages/events.toml
target/debug/obop serve --dev-auth --addr 0.0.0.0:8080

# 2. In this repo:
vp install
vp dev              # → http://localhost:5173
```

The Vite dev server proxies `/api` to `http://127.0.0.1:8080` (configured in `vite.config.ts`), so no CORS and no token in the bundle.

Set `VITE_OBOP_TOKEN` in `.env` to the dev-auth token obop prints on startup. Restart the dev server after changing `.env`.

For realistic testing, don't use `dev-admin` — create a user with only the production groups:

```sh
echo "test-password" | target/debug/obop admin create venuedesk \
  --groups venue_bookings.booker,venue_bookings.manager,events.door,events.manager
```

`dev-admin` has more permissions than production. A feature that works with `dev-admin` can still fail live.

## Production

| | |
|---|---|
| **URL** | https://venuedesk.lab.xavidiaz.com |
| **Deploy** | Push to `master` → live in ~5 minutes. No staging. |
| **Backend** | OBOP, built daily from [SpaceCorps/obop](https://github.com/SpaceCorps/obop) `main` for arm64 |
| **Identity** | One shared OBOP person account (`venuedesk`) with four groups: `venue_bookings.booker`, `venue_bookings.manager`, `events.door`, `events.manager`. No login yet. |
| **Data** | In-memory OBOP. Resets to demo data nightly at 04:00 and on each OBOP deploy. Nothing visitors enter is permanent. |

See [PRODUCTION.md](PRODUCTION.md) for proxy rules, deploy details and data resets.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `VITE_OBOP_URL` | `""` | OBOP URL. Empty = same origin (production). |
| `VITE_OBOP_TOKEN` | `""` | Bearer token. Empty = proxy adds it. Set for local dev. |

Both are empty in production. Set them only for local development.

## Stack

- React 19, TypeScript 7, Vite+ with pnpm
- DaisyUI + Tailwind CSS (M3 Expressive styling)
- No backend code — static HTML/JS/CSS calling OBOP's REST API

## Documentation

| Document | Contents |
|---|---|
| [docs/SPEC.md](docs/SPEC.md) | Frontend specification: models, roles, screens, API surface, state flows |
| [docs/stories/](docs/stories/) | User stories with acceptance criteria, linked to GitHub issues |
| [PRODUCTION.md](PRODUCTION.md) | Production rules: deploy, proxy, identity, data resets |

## Licence

Apache-2.0
