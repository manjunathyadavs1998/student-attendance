# Design notes

## 1. What we borrow from `dsa-visualiser`

Findings from reviewing `../dsa-visualiser/app`:

| Pattern | Use here? |
|---|---|
| Tailwind v3 + PostCSS + autoprefixer + `tailwindcss-animate` | ✅ same setup |
| shadcn/ui scaffold (new-york, `cssVariables: true`, lucide) | ✅ but **define the shadcn CSS vars** (dsa-visualiser never did) and only add components when a PR needs them |
| Semantic colour tokens as RGB triplets → `rgb(var(--x) / <alpha-value>)` | ✅ core idea — enables `bg-brand/10`, `border-line/60` |
| Separate vars for SVG/inline use (`--c-x: rgb(var(--x))`) + `color-mix()` tints | ✅ for Recharts fills/strokes |
| Theme by toggling a class on `<html>`, saved to localStorage | ✅ via a Zustand `persist` store |
| Semantic colour meaning (amber = current, green = good…) | ✅ present / absent / late |
| Small keyframe utilities, thin themed scrollbars | ✅ a few |
| three.js background, scanlines, tiny uppercase mono type | ❌ wrong tone for an admin dashboard |
| A second hand-written CSS system (`academy.css`) | ❌ one styling system only |
| 50 unused shadcn components, unused recharts/sonner/next-themes | ❌ install on demand |

## 2. Layout (from the mockup)

```
┌──────┬─────────────────────────────────────────────────────────────┐
│ logo │ Attendly / Student Attendance System          🔔 | avatar ▾ │  header
├──────┼─────────────────────────────────────────────────────────────┤
│ nav  │ Attendance Overview                                        │  page title
│ icons│ [Class][Section][Student search][Date range][Status][Apply][Reset] │ filter bar
│      │ [Total][Present][Absent][Late]   ← KPI cards + sparklines   │
│      │ [Trend line][Class-wise bars][Breakdown donut]              │
│      │ [Records table ...............][Requiring attention]        │
│ ⎋    │                                                             │
└──────┴─────────────────────────────────────────────────────────────┘
```

- Grid: KPI row 4 equal columns; chart row ≈ 1.15 / 1.05 / 1; bottom row ≈ 2 / 1.
- Sidebar: narrow icon rail (~80px); active item = dark rounded tile with white icon; logout pinned bottom.
- Cards: white, ~16px radius, very soft shadow, ~24px padding, title (semibold ~18px) + muted subtitle.

## 3. Tokens (approximated from the mockup)

| Token | Light (RGB) | Use |
|---|---|---|
| `canvas` | 245 246 248 | page background (`bg-canvas`; renamed from `bg` to avoid `bg-bg`) |
| `surface` | 255 255 255 | cards, header, sidebar |
| `surface-2` | 243 244 246 | table header, hover, input bg |
| `line` | 229 231 235 | borders, dividers |
| `t1` | 17 24 39 | headings, values |
| `t2` | 75 85 99 | body text |
| `t3` | 104 111 124 | muted / captions |
| `brand` | 240 106 79 | coral: logo, primary button, active accents |
| `present` | 34 170 102 | green: present, success |
| `absent` | 240 112 90 | coral-red: absent, below threshold |
| `late` | 245 180 60 | amber: late |
| `nav-active` | 28 28 32 | active sidebar tile |
| `present-strong` | 20 122 58 | green text on a `present/12` tint |
| `absent-strong` | 196 62 42 | red text on an `absent/12` tint |
| `late-strong` | 161 98 7 | amber text on a `late/12` tint |

Status chips use the colour at ~12% as background and a darker text shade
(`present/12` + `text-present-strong`, etc.). The dark theme flips the same
variable names later.

- Radius: `--radius: 0.75rem` (cards use `rounded-2xl`).
- Shadow: `0 1px 2px rgb(16 24 40 / 0.04), 0 1px 3px rgb(16 24 40 / 0.06)`.

## 4. Typography

- **Google Sans** for everything (loaded from Google Fonts: weights 400/500/600/700),
  fallback `ui-sans-serif, system-ui, sans-serif`. Tabular numbers (`tabular-nums`) for KPIs and tables.
- Scale: page title 28/700, card title 18/600, KPI value 30/700, body 14/400, caption 12-13/400.
