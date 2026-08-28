# Design — Todo List Life Dashboard

## Architecture

This is a **single-page, client-side-only** application. There is no build step, no package manager, and no server. The entire app is three files:

```
index.html   →  structure & markup
css/style.css  →  all visual styles
js/app.js    →  all behaviour & state
```

---

## Visual Design System

### Typography
| Role | Font | Weight |
|---|---|---|
| Greeting headline | DM Serif Display | 400 (italic-capable) |
| UI / body | Inter | 400, 500, 600, 700 |
| Timer digits | JetBrains Mono | 600 |

Fonts are loaded from Google Fonts via `<link>` in `<head>`.

### Color Palette

#### Light Mode
| Token | Value | Usage |
|---|---|---|
| `--bg` | `#f5f4f0` | Page background (warm off-white) |
| `--surface` | `#ffffff` | Card / panel background |
| `--surface-2` | `#faf9f7` | Alternate surface (todo rows) |
| `--border` | `#e8e4de` | All borders |
| `--ink` | `#1c1917` | Primary text |
| `--ink-3` | `#78716c` | Muted / secondary text |
| `--brand` | `#7c6af7` | Primary accent (indigo-purple) |
| `--accent` | `#f59e0b` | Secondary accent (amber) |

#### Dark Mode
Dark mode uses warm dark backgrounds (`#0e0d0c`, `#1a1917`) to avoid cold navy tones. All tokens are redefined under `[data-theme="dark"]`.

### Spacing & Radius
- Border radius: `8px` (sm), `14px` (md), `20px` (lg), `28px` (xl), `9999px` (pill)
- Layout gap: `24px` between major sections
- Card padding: `26px`

### Shadows
Three levels: `xs` (1px), `sm` (8px blur), `md` (24px blur), `lg` (48px blur for modal).

---

## Layout

```
┌─────────────────────────────────────────┐
│  TOPBAR  (sticky)                       │
│  Brand · Clock + Date · Theme Toggle    │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│  GREETING HERO  (full width)            │
│  Gradient banner · serif headline       │
│  Name display + edit button             │
└─────────────────────────────────────────┘
┌────────────────┬────────────────────────┐
│  FOCUS TIMER   │  TO-DO LIST            │
│  340px fixed   │  flexible width        │
│  SVG ring      │  Scrollable task list  │
│  Controls      │  Sort dropdown         │
└────────────────┴────────────────────────┘
┌─────────────────────────────────────────┐
│  QUICK LINKS  (full width)              │
│  Pill chip bookmarks                    │
└─────────────────────────────────────────┘
```

On screens ≤ 780px the two-column grid collapses to a single column.

---

## Component Details

### Greeting Hero
- Full-width banner with CSS gradient (`var(--brand)` → `#a78bfa` → `#c4b5fd`)
- Two decorative blurred blob circles (pure CSS, `border-radius: 50%`, `rgba` backgrounds)
- Eyebrow text (time-of-day label) in small-caps
- Main headline in DM Serif Display
- Inline name editor (hidden by default, revealed on button click)

### Focus Timer
- SVG `<circle>` ring, `r=50` inside a `120×120` viewBox
- `stroke-dasharray: 314.16` (2π × 50), animated via `stroke-dashoffset`
- Timer digits in JetBrains Mono, centred absolutely inside the SVG container
- Three pill buttons: Start (brand), Pause (amber), Reset (neutral)
- Custom duration input in the panel header row

### To-Do List
- Custom checkbox: `appearance: none`, drawn with CSS `::after` checkmark
- Task rows use `display: flex` with edit/delete actions hidden until hover (`opacity: 0 → 1`)
- Edit opens a modal with backdrop blur
- Duplicate check is case-insensitive (`toLowerCase()` comparison)
- Sort is non-destructive — original `tasks` array order is preserved; a sorted copy is rendered

### Quick Links
- Each link is an `<a>` tag styled as a pill chip
- Favicon loaded from `https://www.google.com/s2/favicons?domain=…&sz=16`
- Delete button sits inside the `<a>`, uses `e.preventDefault()` + `e.stopPropagation()`

### Edit Modal
- Fixed position, full viewport overlay
- Backdrop: `rgba(0,0,0,.4)` + `backdrop-filter: blur(6px)`
- Box animates in with `pop-in` keyframe (`scale(.9) → scale(1)`)
- Closes on backdrop click, Cancel button, or Escape key

---

## State Management

All state lives in plain JS variables. No reactive framework.

| Variable | Type | Persisted |
|---|---|---|
| `tasks` | `Array<{id, text, done}>` | ✅ LocalStorage `'tasks'` |
| `links` | `Array<{name, url}>` | ✅ LocalStorage `'links'` |
| `duration` | `number` (minutes) | ✅ LocalStorage `'timerDuration'` |
| `remaining` | `number` (seconds) | ❌ resets on reload |
| `running` | `boolean` | ❌ resets on reload |
| theme | `'light' \| 'dark'` | ✅ LocalStorage `'theme'` |
| userName | `string` | ✅ LocalStorage `'userName'` |

### LocalStorage Helper
```js
const Store = {
  get(key, fallback)  { /* JSON.parse with try/catch */ },
  set(key, value)     { /* JSON.stringify */ },
};
```

---

## Security Considerations
- All user-supplied text is HTML-escaped via an `esc()` function before being inserted with `innerHTML` to prevent XSS.
- External link chips use `rel="noopener noreferrer"` and `target="_blank"`.
