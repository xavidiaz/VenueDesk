# VB-11: M3 Expressive visual upgrade

**Priority:** Medium
**Module:** venue-bookings (cross-cutting, visual only)
**Reference:** https://m3.material.io/blog/building-with-m3-expressive

## User story

As a venue booker, I want the app to feel modern, alive, and easy to scan at a glance, so I can find what matters fast and enjoy using it daily.

## M3 Expressive tactics to apply

### 1. Shape variety
- **Cards**: Mix corner radii — booking cards with `rounded-3xl` (28px), stage group containers with `rounded-2xl` (16px)
- **FAB**: M3 Expressive uses a boxier shape (`rounded-2xl`) instead of circle, with a medium size
- **Chips**: Pill shape (`rounded-full`) — already done
- **Status badges**: Pill shape — already done
- **Search bar**: Stadium shape (`rounded-full`) — already done

### 2. Vibrant color
- **Status badges**: Replace gray-based with vibrant M3 tones:
  - `requested` → secondary container (amber/warm)
  - `confirmed` → primary container (blue)
  - `played` → tertiary container (green)
  - `cancelled` → surface variant (muted)
- **Stage group headings**: Use primary color, not muted gray
- **FAB**: Primary container color (not plain primary)
- **Surface tones**: Card backgrounds use `surface-container-low`, stage groups use `surface-container`

### 3. Typography emphasis
- **Page title**: Large, bold (`text-2xl font-bold`)
- **Performer name on cards**: Medium weight, slightly larger (`text-base font-semibold`)
- **Stage headings**: Emphasized — uppercase tracking with primary color accent
- **Detail panel performer name**: Display-style (`text-xl font-bold`)
- **Time ranges**: Tabular nums for alignment

### 4. Content containers
- **Stage groups in Today view**: Wrap in a tinted surface container with rounded corners
- **Detail panel fields**: Group into a contained card instead of bare table rows

### 5. Spring-based motion
- **Panel slide**: Replace linear 300ms with spring physics (`cubic-bezier(0.34, 1.56, 0.64, 1)`)
- **Card enter**: Staggered fade-in + slight translateY on list load
- **Status badge change**: Scale bounce on state transition
- **FAB**: Subtle scale spring on press

### 6. Component updates
- **Extended FAB**: Show label "New booking" alongside + icon (collapses to icon-only on scroll)
- **Search bar**: M3 search style with rounded container and leading search icon
- **Loading indicator**: M3 linear progress instead of/alongside skeletons

### 7. Hero moment
- **Mark as Played**: When tapping "✓ Played", the card briefly pulses with a green glow and the badge morphs from "Confirmed" to "Played" with a spring animation. One standout moment per the M3 guidance ("stick to one or two").

## Technical approach
- Pure CSS/Tailwind — no new libraries
- daisyUI 5 theme tokens for color (extend with M3 color roles where needed)
- CSS `@keyframes` + Tailwind `animate-*` utilities for spring motion
- `transition-timing-function: cubic-bezier(...)` for spring curves
- CSS `@starting-style` for card enter animations where supported

## Out of scope
- Dynamic color / Material You theming (requires runtime theme generation)
- Shape library (35 decorative shapes — overkill for this app)
- Navigation bar / navigation rail (removed from app, only bookings module)
- Foldable / large screen canonical layouts (mobile-first only for now)

## Affected files
- `src/components/ui.tsx` — FAB, StatusBadge, SkeletonList, cards
- `src/components/SidePanel.tsx` — spring animation
- `src/components/BookingDetailPanel.tsx` — typography, containers
- `src/pages/BookingsPage.tsx` — card styles, stage groups, search bar, FAB
- `src/index.css` or `tailwind.config.ts` — animation keyframes, spring curves
