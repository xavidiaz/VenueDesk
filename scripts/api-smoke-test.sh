#!/usr/bin/env bash
# API smoke test for the venue_bookings module.
# Verifies every endpoint returns the expected status and shape.
#
# Usage:
#   ./scripts/api-smoke-test.sh                       # default: berth-host:18080, real accounts
#   BASE_URL=http://localhost:8080 ./scripts/api-smoke-test.sh
#   DEV_AUTH=1 ./scripts/api-smoke-test.sh             # use dev-admin token (--dev-auth mode)
#
# Requires: curl, jq

set -euo pipefail

BASE="${BASE_URL:-http://berth-host:18080}"
PASS=0
FAIL=0
TOTAL=0

# ── Helpers ──────────────────────────────────────────────────────────────────

red()   { printf '\033[31m%s\033[0m' "$1"; }
green() { printf '\033[32m%s\033[0m' "$1"; }

get_token() {
  if [ "${DEV_AUTH:-}" = "1" ]; then
    echo "dev-admin"
  else
    curl -s -X POST -H 'Content-Type: application/json' \
      -d "{\"username\":\"$1\",\"password\":\"$2\"}" \
      "$BASE/api/auth/login" | jq -r '.token'
  fi
}

api() {
  local method="$1" path="$2" token="$3" body="${4:-}"
  if [ "$method" = "GET" ]; then
    curl -s -w '\n%{http_code}' -H "Authorization: Bearer $token" "$BASE$path"
  else
    curl -s -w '\n%{http_code}' -X POST \
      -H "Authorization: Bearer $token" \
      -H 'Content-Type: application/json' \
      -d "$body" "$BASE$path"
  fi
}

check() {
  local name="$1" expect_status="$2" response="$3"
  local status body
  TOTAL=$((TOTAL + 1))
  status=$(echo "$response" | tail -1)
  body=$(echo "$response" | sed '$d')

  if [ "$status" = "$expect_status" ]; then
    printf '  %-50s %s\n' "$name" "$(green PASS)"
    PASS=$((PASS + 1))
  else
    printf '  %-50s %s (got %s, expected %s)\n' "$name" "$(red FAIL)" "$status" "$expect_status"
    echo "    Response: $(echo "$body" | head -c 200)"
    FAIL=$((FAIL + 1))
  fi
}

check_json() {
  local name="$1" expect_status="$2" jq_test="$3" response="$4"
  local status body
  TOTAL=$((TOTAL + 1))
  status=$(echo "$response" | tail -1)
  body=$(echo "$response" | sed '$d')

  if [ "$status" != "$expect_status" ]; then
    printf '  %-50s %s (got %s, expected %s)\n' "$name" "$(red FAIL)" "$status" "$expect_status"
    echo "    Response: $(echo "$body" | head -c 200)"
    FAIL=$((FAIL + 1))
    return
  fi

  if echo "$body" | jq -e "$jq_test" > /dev/null 2>&1; then
    printf '  %-50s %s\n' "$name" "$(green PASS)"
    PASS=$((PASS + 1))
  else
    printf '  %-50s %s (status ok, jq check failed: %s)\n' "$name" "$(red FAIL)" "$jq_test"
    echo "    Response: $(echo "$body" | head -c 200)"
    FAIL=$((FAIL + 1))
  fi
}

extract() {
  local response="$1" jq_path="$2"
  echo "$response" | sed '$d' | jq -r "$jq_path"
}

echo "╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌"
echo " VenueDesk API Smoke Test"
echo " Base: $BASE"
echo "╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌"

# ── Get tokens ───────────────────────────────────────────────────────────────

echo ""
echo "Getting tokens..."
ADMIN_TOKEN=$(get_token admin passwordpass)
if [ -z "$ADMIN_TOKEN" ] || [ "$ADMIN_TOKEN" = "null" ]; then
  echo "$(red 'FATAL: could not get admin token')"
  exit 1
fi
echo "  admin token: ${ADMIN_TOKEN:0:20}..."

# ── Meta ─────────────────────────────────────────────────────────────────────

echo ""
echo "Meta"
R=$(api GET /api/meta "$ADMIN_TOKEN")
check_json "GET /api/meta" "200" '.modules | length > 0' "$R"

# ── Stage CRUD ───────────────────────────────────────────────────────────────

echo ""
echo "Stage CRUD"

# create
R=$(api POST /api/venue_bookings_stage/create "$ADMIN_TOKEN" '{"name":"Main room"}')
check_json "stage create" "200" '.value.id and .value.active == true' "$R"
STAGE_ID=$(extract "$R" '.value.id')

# create without name (should fail)
R=$(api POST /api/venue_bookings_stage/create "$ADMIN_TOKEN" '{}')
check "stage create (no name) → 400" "400" "$R"

# get
R=$(api POST /api/venue_bookings_stage/get "$ADMIN_TOKEN" "{\"id\":\"$STAGE_ID\"}")
check_json "stage get" "200" '.value.name == "Main room"' "$R"

# list
R=$(api POST /api/venue_bookings_stage/list "$ADMIN_TOKEN" '{}')
check_json "stage list" "200" '.value | length > 0' "$R"

# search (uses filter, not query)
R=$(api POST /api/venue_bookings_stage/search "$ADMIN_TOKEN" '{"filter":[{"field":"name","op":"contains","value":"Main"}]}')
check_json "stage search" "200" '.value.rows | length > 0' "$R"

# update
R=$(api POST /api/venue_bookings_stage/update "$ADMIN_TOKEN" "{\"id\":\"$STAGE_ID\",\"active\":false}")
check_json "stage update (deactivate)" "200" '.value.active == false' "$R"

# re-activate for booking tests
api POST /api/venue_bookings_stage/update "$ADMIN_TOKEN" "{\"id\":\"$STAGE_ID\",\"active\":true}" > /dev/null

# bulk_create
R=$(api POST /api/venue_bookings_stage/bulk_create "$ADMIN_TOKEN" '{"rows":[{"name":"Terrace"},{"name":"Bar"}]}')
check_json "stage bulk_create" "200" '.value.created == 2' "$R"

# delete (create a throwaway first)
R=$(api POST /api/venue_bookings_stage/create "$ADMIN_TOKEN" '{"name":"to-delete"}')
DEL_STAGE=$(extract "$R" '.value.id')
R=$(api POST /api/venue_bookings_stage/delete "$ADMIN_TOKEN" "{\"id\":\"$DEL_STAGE\"}")
check "stage delete" "200" "$R"

# ── Booking CRUD ─────────────────────────────────────────────────────────────

echo ""
echo "Booking CRUD"

# create
R=$(api POST /api/venue_bookings_booking/create "$ADMIN_TOKEN" \
  "{\"stage_id\":\"$STAGE_ID\",\"performer_name\":\"DJ PiPi\",\"day\":\"2026-12-20\",\"start_minute\":1260,\"end_minute\":1380}")
check_json "booking create" "200" '.value.state == "requested"' "$R"
BOOKING_ID=$(extract "$R" '.value.id')

# overlap (same stage, same day, overlapping time)
R=$(api POST /api/venue_bookings_booking/create "$ADMIN_TOKEN" \
  "{\"stage_id\":\"$STAGE_ID\",\"performer_name\":\"Other\",\"day\":\"2026-12-20\",\"start_minute\":1300,\"end_minute\":1400}")
check_json "booking overlap → 400" "400" '.code == "assertion_failed"' "$R"

# ends before starts
R=$(api POST /api/venue_bookings_booking/create "$ADMIN_TOKEN" \
  "{\"stage_id\":\"$STAGE_ID\",\"performer_name\":\"Bad\",\"day\":\"2026-12-21\",\"start_minute\":1380,\"end_minute\":1260}")
check_json "booking ends_before_starts → 400" "400" '.assert_key == "ends_after_start"' "$R"

# get
R=$(api POST /api/venue_bookings_booking/get "$ADMIN_TOKEN" "{\"id\":\"$BOOKING_ID\"}")
check_json "booking get" "200" '.value.performer_name == "DJ PiPi"' "$R"

# list
R=$(api POST /api/venue_bookings_booking/list "$ADMIN_TOKEN" '{}')
check_json "booking list" "200" '.value | length > 0' "$R"

# search
R=$(api POST /api/venue_bookings_booking/search "$ADMIN_TOKEN" \
  '{"filter":[{"field":"performer_name","op":"contains","value":"PiPi"}]}')
check_json "booking search" "200" '.value.rows | length > 0' "$R"

# update
R=$(api POST /api/venue_bookings_booking/update "$ADMIN_TOKEN" \
  "{\"id\":\"$BOOKING_ID\",\"notes\":\"Bring own PA\"}")
check_json "booking update" "200" '.value.notes == "Bring own PA"' "$R"

# ── State actions ────────────────────────────────────────────────────────────

echo ""
echo "Booking state actions"

# confirm
R=$(api POST /api/venue_bookings_booking/confirm "$ADMIN_TOKEN" "{\"id\":\"$BOOKING_ID\"}")
check_json "confirm (requested → confirmed)" "200" '.value.state == "confirmed"' "$R"

# confirm again (should fail — not requested)
R=$(api POST /api/venue_bookings_booking/confirm "$ADMIN_TOKEN" "{\"id\":\"$BOOKING_ID\"}")
check "confirm again → 400" "400" "$R"

# mark_played
R=$(api POST /api/venue_bookings_booking/mark_played "$ADMIN_TOKEN" "{\"id\":\"$BOOKING_ID\"}")
check_json "mark_played (confirmed → played)" "200" '.value.state == "played"' "$R"

# update played → immutable
R=$(api POST /api/venue_bookings_booking/update "$ADMIN_TOKEN" \
  "{\"id\":\"$BOOKING_ID\",\"notes\":\"should fail\"}")
check_json "update played → 409 immutable" "409" '.code == "immutable_record"' "$R"

# cancel_requested: new booking → cancel
R=$(api POST /api/venue_bookings_booking/create "$ADMIN_TOKEN" \
  "{\"stage_id\":\"$STAGE_ID\",\"performer_name\":\"Cancel Req\",\"day\":\"2026-12-22\",\"start_minute\":600,\"end_minute\":720}")
CR_ID=$(extract "$R" '.value.id')
R=$(api POST /api/venue_bookings_booking/cancel_requested "$ADMIN_TOKEN" "{\"id\":\"$CR_ID\"}")
check_json "cancel_requested" "200" '.value.state == "cancelled"' "$R"

# cancel_confirmed: new booking → confirm → cancel
R=$(api POST /api/venue_bookings_booking/create "$ADMIN_TOKEN" \
  "{\"stage_id\":\"$STAGE_ID\",\"performer_name\":\"Cancel Conf\",\"day\":\"2026-12-23\",\"start_minute\":600,\"end_minute\":720}")
CC_ID=$(extract "$R" '.value.id')
api POST /api/venue_bookings_booking/confirm "$ADMIN_TOKEN" "{\"id\":\"$CC_ID\"}" > /dev/null
R=$(api POST /api/venue_bookings_booking/cancel_confirmed "$ADMIN_TOKEN" "{\"id\":\"$CC_ID\"}")
check_json "cancel_confirmed" "200" '.value.state == "cancelled"' "$R"

# delete a mutable booking
R=$(api POST /api/venue_bookings_booking/create "$ADMIN_TOKEN" \
  "{\"stage_id\":\"$STAGE_ID\",\"performer_name\":\"Delete Me\",\"day\":\"2026-12-25\",\"start_minute\":600,\"end_minute\":720}")
DEL_ID=$(extract "$R" '.value.id')
R=$(api POST /api/venue_bookings_booking/delete "$ADMIN_TOKEN" "{\"id\":\"$DEL_ID\"}")
check "booking delete" "200" "$R"

# ── Permission checks ────────────────────────────────────────────────────────

echo ""
echo "Permissions"

# viewer has no venue_bookings groups — OBOP returns 404 (hides model existence)
VIEWER_TOKEN=$(get_token viewer passwordpass)
R=$(api POST /api/venue_bookings_stage/create "$VIEWER_TOKEN" '{"name":"Should Fail"}')
check "stage create (viewer) → 404" "404" "$R"

R=$(api POST /api/venue_bookings_stage/list "$VIEWER_TOKEN" '{}')
check "stage list (viewer) → 404" "404" "$R"

# ── Summary ──────────────────────────────────────────────────────────────────

echo ""
echo "╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌"
printf " Results: %s passed, %s failed, %s total\n" \
  "$(green "$PASS")" "$(red "$FAIL")" "$TOTAL"
echo "╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌"

if [ "$FAIL" -gt 0 ]; then
  exit 1
fi
