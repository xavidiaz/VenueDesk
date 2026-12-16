# UX-10: Handle denied (masked) fields in API responses

- **Module:** Common
- **Spec:** OBOP API response envelope `{ value, denied }` — fields the caller's groups cannot read
- **Priority:** Medium
- **Issue:** [#24](https://github.com/xavidiaz/VenueDesk/issues/24)

## Story

**As a** user whose role does not grant access to certain fields,
**I want** masked fields to show a clear placeholder instead of empty or broken values,
**so that** I understand the data is hidden, not missing.

## Acceptance criteria

1. When an API response includes `denied: ["performer_email", "performer_phone"]`, those fields are shown as "Hidden" or a lock icon, not as empty strings.
2. On create/edit forms, denied fields are omitted entirely (not shown as disabled inputs with no value).
3. The `denied` array from every `get` and `search` response is checked and applied.

## Affected pages

- BookingDetail.tsx (performer contact fields are `class: internal`)
- EventDetail.tsx (attendee name/email/phone are `class: internal`, `personal_data: true`)

## Notes

OBOP returns `denied: string[]` in every `{ value, denied }` envelope. Currently the frontend ignores the `denied` array entirely. Fields with `class: internal` or `personal_data: true` are masked by OBOP for users without the model's read group at the field level. In production this doesn't surface (the shared account has all groups), but in local dev with restricted accounts it will.
