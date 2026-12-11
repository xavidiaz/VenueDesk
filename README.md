# VenueDesk

End-user client app for venue booking and event management, powered by [OBOP](https://github.com/SpaceCorps/obop) as the backend.

**Live demo:** https://venuedesk.lab.xavidiaz.com (resets to demo data every night)

Built with React + Vite+ (viteplus.dev), served as static files. OBOP handles all data, rules and permissions — this app is a pure front end that calls `POST /api/{model}/{command}`.

## What it does

| View | For | What |
|---|---|---|
| **Home** | Booker / Manager | 5 quick actions, upcoming bookings and events at a glance |
| **Bookings** | Booker | List, filter, create and manage performer bookings (request → confirm → played) |
| **Events** | Manager | Create events, build programme, manage attendee list |
| **Door** | Door staff | Select an event, search attendees by name, check them in with arrival counts |

Uses two OBOP modules: **Venue Bookings** (`venue_bookings`) and **Events** (`events`).

## Quick start (local development)

```sh
# 1. In the obop repo: build, install the two modules and start the server
cargo build
target/debug/obop modules install packages/venue_bookings.toml
target/debug/obop modules install packages/events.toml
target/debug/obop serve --dev-auth --addr 127.0.0.1:8080

# 2. In this repo: start the dev server (proxies /api to OBOP)
pnpm install
vp dev
# → opens at http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://127.0.0.1:8080`, so no CORS issues and no token needed in the client bundle. `--dev-auth` provides fixed tokens (`dev-admin`, `dev-sales`, `dev-agent`) on localhost.

For more realistic testing, create a user with only the production groups:

```sh
echo "test-password" | target/debug/obop admin create venuedesk \
  --groups venue_bookings.booker,venue_bookings.manager,events.door,events.manager
```

## Production

- **Deploy:** push to `master` → live at https://venuedesk.lab.xavidiaz.com in ~5 minutes.
- **Proxy:** nginx forwards only `POST /api/(venue_bookings_*|events_*)/command` to OBOP. All other API paths get 403. The proxy adds the bearer token — it never appears in the client bundle.
- **Identity:** one shared OBOP person account (`venuedesk`) with four groups: `venue_bookings.booker`, `venue_bookings.manager`, `events.door`, `events.manager`. No login, no per-visitor identity.
- **Data:** OBOP runs in memory. Resets to demo data at 04:00 daily and on each OBOP image deploy. Nothing visitors enter is permanent.
- **OBOP version:** built daily from SpaceCorps/obop `main`. An upstream change can reach production within a day without a VenueDesk push.
- **Don't change:** `Dockerfile`, `deploy/`, `.github/workflows/` — they belong to the deployment.

## Configuration

| Variable | Default | What |
|---|---|---|
| `VITE_OBOP_URL` | `""` (empty) | OBOP instance URL. Empty = same origin (production). |
| `VITE_OBOP_TOKEN` | `""` (empty) | Bearer token. Empty = no Authorization header (proxy adds it). |

Both are empty in production. Set them only for local testing without the Vite proxy.

## Build for production

```sh
pnpm run build   # outputs to dist/
```

## Stack

- React 19 + TypeScript 7
- Vite+ (viteplus.dev) with pnpm
- No backend code — talks to OBOP REST API only (`POST /api/{model}/{command}`)
- Static HTML/JS/CSS output

## License

Apache-2.0
