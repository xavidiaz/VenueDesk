# UX-11: Filter chips scroll hint

**Priority:** Low
**Module:** ui

## User story

As a user on a small screen, I can see the filter chip row is scrollable without an ugly browser scrollbar. A subtle fade on the right edge tells me there's more content to scroll to.

## Acceptance criteria

1. The horizontal scrollbar on the filter chips row is hidden (all browsers).
2. When more chips overflow to the right, a gradient fade on the right edge hints that the row is scrollable.
3. When the row is scrolled fully to the end, the right fade disappears.
4. Touch/swipe and mouse drag still scroll the row normally.

## Design

- Hide scrollbar via `scrollbar-width: none` (Firefox) and `::-webkit-scrollbar { display: none }` (Chrome/Safari).
- Right fade: a CSS `mask-image` linear gradient or an `::after` pseudo-element with a fade-to-background gradient.
- Fade appears only when `scrollLeft + clientWidth < scrollWidth` (i.e. there's overflow to the right).

## Files

- `src/components/ui.tsx` — `FilterChips` component
- `src/index.css` — scrollbar-hide utility if needed
- `src/components/ui.test.tsx` or inline — test that scrollbar-hide class is applied
