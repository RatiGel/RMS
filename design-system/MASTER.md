# Qiravo Design System: "Ink & Signal"

Source of truth for every surface: landing, auth, tenant dashboard, super-admin.
Tokens live in `app/globals.css`. Components consume semantic tokens only; no raw
Tailwind palette colors (`blue-600`, `violet-500`...) in feature code.

## 1. Design read

B2B operations software for owner-run rental businesses (equipment, event gear,
cameras, tools, vehicles) in Georgia. Users live in it all day: speed, legibility,
trust. The look is a precise operations ledger, not a marketing toy.

| Surface   | Variance | Motion | Density |
|-----------|----------|--------|---------|
| Landing   | 6        | 4      | 4       |
| Auth      | 4        | 3      | 3       |
| App + SA  | 3        | 3      | 6       |

### Retired (the "AI look")
- Blue to indigo gradients on buttons, nav items, banners, avatars, text
- Glow blobs, drifting mesh, dotted-grid backdrops
- Icon-in-tinted-square on every card and header
- Hover lift + colored shadow on every card
- Centered hero with fake browser window, invented stats and testimonials
- Plus Jakarta Sans (no full Cyrillic, so Russian fell back to system font)

## 2. Color

Neutral ink base, one signal accent. Light and dark designed together.

| Token                  | Role                                         |
|------------------------|----------------------------------------------|
| `background`           | page                                         |
| `card` / `popover`     | raised surfaces                              |
| `foreground`           | ink text                                     |
| `muted-foreground`     | secondary text (AA on background and card)   |
| `border` / `input`     | 1px hairlines                                |
| `primary`              | ink. Primary buttons, selected states        |
| `brand`                | signal orange. Logo mark, active-nav bar, "on rent" state, chart series 1, landing highlights. Text on brand is ink (`brand-foreground`), never white |
| `accent` / `muted`     | neutral hover and subtle fills               |
| `success`              | available, returned, paid                    |
| `warning`              | maintenance, unpaid                          |
| `info`                 | confirmed, partial                           |
| `destructive`          | overdue, cancelled, delete                   |

Status mapping (`components/shared/status-badge.tsx`):

| Domain  | success            | brand        | info       | warning      | destructive | neutral |
|---------|--------------------|--------------|------------|--------------|-------------|---------|
| Asset   | available          | rented       |            | maintenance  |             | retired |
| Booking | returned           | active       | confirmed  |              | cancelled   | draft   |
| Invoice | paid               |              | partial    | unpaid       | overdue     |         |

Status always pairs color with a text label; the leading dot is the only dot
allowed in the UI, because it carries real state.

## 3. Typography

- **Onest** (Latin + full Cyrillic): UI and display. Weights 400 / 500 / 600 / 700.
- **Geist Mono**: invoice numbers, serials, codes, timestamps.
- **Noto Sans Georgian**: fallback in the stack so `ka` renders in a designed face.
- Money and counts use `tabular-nums`.

| Role          | Size / weight / tracking            |
|---------------|-------------------------------------|
| Display (landing H1) | 44-60px / 600 / -0.035em     |
| Page title    | 22-24px / 600 / -0.02em             |
| Section title | 15-16px / 600                       |
| Body (app)    | 14px / 400 / 1.5                    |
| Body (landing)| 16-18px / 400 / 1.6, max 60ch       |
| Label / meta  | 12-13px / 500                       |

No gradient text. No uppercase-tracked eyebrows in the app chrome.

## 4. Shape and elevation

- Radius rule: controls (button, input, select) 8px; containers (card, panel,
  dialog) 12px; status pills 6px. Nothing fully round except avatars.
- Flat by default. Containers get a 1px border, no shadow.
- Shadow only for floating layers (popover, dropdown, dialog, toast):
  `--shadow-float`.
- Interactive cards: border darkens on hover. No translate, no colored glow.

## 5. Spacing and layout

- 4px grid. App gutters 24px (mobile 16px), page max width 1400px.
- App shell: 240px sidebar (64px collapsed), 56px header.
- Page header: title + one-line subtitle on the left, actions on the right. No icon tile.
- KPIs: one bordered strip split into cells with hairline dividers, not floating cards.

## 6. Motion

| Token          | Value                              | Use                  |
|----------------|------------------------------------|----------------------|
| `--ease-out`   | `cubic-bezier(0.2, 0.8, 0.2, 1)`   | everything entering  |
| fast           | 120ms                              | hover, press         |
| base           | 200ms                              | state change         |
| enter          | 320ms                              | page and panel enter |

- App: page content fades up 6px once on route enter. No per-card cascades.
- Landing: hero enters once; sections reveal on scroll via CSS scroll-driven
  animation behind `@supports`, so unsupported browsers just show content.
- Press feedback: `translate-y-px`.
- `prefers-reduced-motion` disables all of it.

## 7. Icons

`lucide-react` (existing dependency). Global stroke width 1.75. 16px inline,
18px nav. Icon-only buttons carry `aria-label`.

## 8. Copy rules

- No em dashes in new copy.
- No invented metrics, logos or testimonials. Only real product facts
  (plans and prices from `contexts/subscription-context.tsx`, GEL/USD, en/ka/ru).
- One label per intent: signup is "Start free" everywhere.

## 9. Super admin

Same tokens. The SA sidebar is ink (inverted) in both themes so operators always
know they are in platform-admin context.
