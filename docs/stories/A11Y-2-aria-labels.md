# A11Y-2: ARIA labels and roles

- **Module:** Common
- **Priority:** Medium
- **Issue:** [#12](https://github.com/xavidiaz/VenueDesk/issues/12)

## Story

**As a** screen reader user,
**I want** all interactive elements to have descriptive labels,
**so that** I can understand the purpose of each control.

## Acceptance criteria

1. `QuickAction` buttons on the Home page have `aria-label` attributes (not just emoji).
2. `FilterTabs` buttons have `aria-pressed` to indicate the active filter.
3. `ActionButton` has `type="button"` to prevent accidental form submission.
4. Door page: the event `<select>` and name search `<input>` have `<label>` or `aria-label`.
5. Mobile hamburger dropdown has `role="menu"` on the `<ul>` and `role="menuitem"` on `<li>` children.

## Affected files

- `src/components/ui.tsx` (QuickAction, FilterTabs, ActionButton)
- `src/pages/Door.tsx` (select, input)
- `src/Layout.tsx` (mobile menu)
