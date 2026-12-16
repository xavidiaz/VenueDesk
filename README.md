# VenueDesk

End-user client app for venue booking and event management, powered by [OBOP](https://github.com/SpaceCorps/obop) as the backend.

**Live demo:** https://venuedesk.lab.xavidiaz.com — resets to demo data every night at 04:00.

A pure front end (React + Vite+, static files). OBOP handles data, rules and permissions; VenueDesk calls `POST /api/{model}/{command}` and renders the result.

## Screens

| Screen | For | What |
|---|---|---|
| **Home** | Everyone | 5 quick actions, upcoming bookings and events |
| **Bookings** | Booker | List, create, confirm → played flow, quick filters (Today, Coming up, Requested, Confirmed) |
| **Events** | Manager | Create events, view programme and attendee list, announce → done flow |
| **Door** | Door staff | Pick an event, search attendees by name, one-tap check-in with live arrival counts |

Uses two OBOP modules: **Venue Bookings** (`venue_bookings`) and **Events** (`events`).

## Local development

```sh
# 1. In the obop repo (github.com/xavidiaz/obop):
cargo build
target/debug/obop modules install packages/venue_bookings.toml
target/debug/obop modules install packages/events.toml
target/debug/obop serve --dev-auth --addr 127.0.0.1:8080

# 2. In this repo:
pnpm install
vp dev              # → http://localhost:5173
```

The Vite dev server proxies `/api` to `http://127.0.0.1:8080` (configured in `vite.config.ts`), so no CORS and no token in the bundle.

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
| **Identity** | One shared OBOP person account (`venuedesk`) with four groups: `venue_bookings.booker`, `venue_bookings.manager`, `events.door`, `events.manager`. No login, no per-visitor identity. |
| **Data** | In-memory OBOP. Resets to demo data nightly at 04:00 and on each OBOP deploy. Nothing visitors enter is permanent. |

**API proxy rules.** Only `POST /api/{model}/{command}` where the model starts with `venue_bookings_` or `events_` is forwarded to OBOP. Everything else gets 403: GET requests, `/api/meta`, `/api/auth/*`, other modules. The proxy adds the bearer token — it never appears in the bundle. Request bodies are capped at 64 KB.

**Don't change** `Dockerfile`, `deploy/`, `.github/workflows/` — they belong to the deployment.

**Don't build** login, logout, user management, or anything that calls `/api/auth/*`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `VITE_OBOP_URL` | `""` | OBOP URL. Empty = same origin (production). |
| `VITE_OBOP_TOKEN` | `""` | Bearer token. Empty = proxy adds it. |

Both are empty in production. Set them only for local testing without the Vite proxy.

## Stack

- React 19, TypeScript 7, Vite+ with pnpm
- No backend code — static HTML/JS/CSS calling OBOP's REST API

## Documentation

| Document | Contents |
|---|---|
| [docs/SPEC.md](docs/SPEC.md) | Frontend specification: models, roles, screens, API surface, state flows |
| [docs/stories/](docs/stories/) | User stories with acceptance criteria, linked to GitHub issues |
| [PRODUCTION.md](PRODUCTION.md) | Production rules: deploy, proxy, identity, data resets |

## Licence

Apache-2.0
