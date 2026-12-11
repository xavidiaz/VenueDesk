# VenueDesk

End-user client app for venue booking and event management, powered by [OBOP](https://github.com/SpaceCorps/obop) as the backend.

Built with React + Vite+ (viteplus.dev), served as static files. OBOP handles all data, rules and permissions — this app is a pure front end.

## What it does

| View | For | What |
|---|---|---|
| **Home** | Booker / Manager | 5 quick actions, upcoming bookings and events at a glance |
| **Bookings** | Booker | List, filter, create and manage performer bookings (request → confirm → played) |
| **Events** | Manager | Create events, build programme, manage attendee list |
| **Door** | Door staff | Select an event, search attendees by name, check them in with arrival counts |

Uses two OBOP modules: **Venue Bookings** (`venue_bookings`) and **Events** (`events`).

## Quick start

```sh
# 1. Start your OBOP backend (from the obop repo)
bash scripts/demo-setup.sh
# → runs at http://127.0.0.1:8080 with dev tokens

# 2. Install Venue Bookings and Events modules
#    (from Customize > Modules in the back office, or CLI)
curl -s -H 'Authorization: Bearer dev-admin' \
  http://127.0.0.1:8080/api/call/module/install \
  -d '{"id":"venue_bookings"}'
curl -s -H 'Authorization: Bearer dev-admin' \
  http://127.0.0.1:8080/api/call/module/install \
  -d '{"id":"events"}'

# 3. Run VenueDesk
cd venuedesk
vp dev
# → opens at http://localhost:5173
```

## Configuration

Edit `.env` or set at build time:

| Variable | Default | What |
|---|---|---|
| `VITE_OBOP_URL` | `http://127.0.0.1:8080` | OBOP instance URL |
| `VITE_OBOP_TOKEN` | `dev-admin` | Bearer token (agent token or dev token) |

## Build for production

```sh
pnpm run build   # outputs to dist/
```

Serve `dist/` as static files from any web server or Sliplane.

## Stack

- React 19 + TypeScript 7
- Vite+ (viteplus.dev) with pnpm
- No backend code — talks to OBOP REST API only
- Static HTML/JS/CSS output

## License

Apache-2.0
