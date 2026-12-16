# EV-5: Client-side `ends_after_start` hint for events

- **Module:** Events (`events`)
- **Spec:** [SPEC.md §5.5](../SPEC.md#55-validation-rules)
- **Priority:** Low
- **Issue:** [#8](https://github.com/xavidiaz/VenueDesk/issues/8)

## Story

**As a** manager creating an event,
**I want** the form to warn me when the end time is before the start time,
**so that** I can fix it before submitting.

## Acceptance criteria

1. When `ends_at <= starts_at`, the end field shows an inline error: "End must be after start."
2. The submit button is disabled while the validation fails.
3. The hint appears on change, not only on submit.
4. Server-side validation remains the authority.

## Affected screens

- `/events/new` (EventNew.tsx)
