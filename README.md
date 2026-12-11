# VenueDesk

End-user client app for venue booking and event management, powered by [OBOP](https://github.com/SpaceCorps/obop) as the backend.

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
# 1. In the obop repo: install the two modules and start the server
target/debug/obop modules install packages/venue_bookings.toml packages/events.toml
target/debug/obop serve --dev-auth --addr 127.0.0.1:8080

# 2. In this repo: start the dev server (proxies /api to OBOP)
pnpm install
vp dev
# → opens at http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://127.0.0.1:8080`, so no CORS issues and no token in the client bundle. `--dev-auth` provides fixed tokens (`dev-admin`, `dev-sales`, `dev-agent`) on localhost.

## Production

In production, `VITE_OBOP_URL` and `VITE_OBOP_TOKEN` are both empty. The built app calls `/api/...` on its own origin, and nginx (or another reverse proxy) forwards those requests to the OBOP instance with the real bearer token added as a header. The token never appears in the client bundle.

## Configuration

| Variable | Default | What |
|---|---|---|
| `VITE_OBOP_URL` | `""` (empty) | OBOP instance URL. Empty = same origin (production). Set to `http://127.0.0.1:8080` for direct access without the dev proxy. |
| `VITE_OBOP_TOKEN` | `""` (empty) | Bearer token. Empty = no Authorization header (proxy adds it). Set only for local testing without a proxy. |

## Build for production

```sh
pnpm run build   # outputs to dist/
```

Serve `dist/` as static files. The Dockerfile builds with empty env vars and runs on unprivileged nginx.

## Stack

- React 19 + TypeScript 7
- Vite+ (viteplus.dev) with pnpm
- No backend code — talks to OBOP REST API only (`POST /api/{model}/{command}`)
- Static HTML/JS/CSS output

## License

Apache-2.0
