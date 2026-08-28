---
inclusion: always
---

# Life Dashboard — Project Steering

## Project Overview
A single-page "Todo List Life Dashboard" web app built with pure HTML, CSS, and Vanilla JavaScript. No frameworks, no backend — everything runs in the browser using LocalStorage.

## Tech Stack
- **HTML5** — semantic structure
- **CSS3** — custom properties, grid/flexbox, animations
- **Vanilla JavaScript (ES6+)** — all interactivity and state
- **LocalStorage** — client-side persistence

## Folder Structure
```
/
├── index.html          # Single HTML entry point
├── css/
│   └── style.css       # All styles (1 file only)
├── js/
│   └── app.js          # All JavaScript (1 file only)
├── .kiro/
│   ├── steering/       # Kiro steering files
│   └── hooks/          # Kiro hook definitions
└── README.md
```

## Features
- Live clock & time-based greeting
- Custom name in greeting (saved to LocalStorage)
- Focus Timer with SVG progress ring (configurable duration)
- To-Do List with add / edit / delete / complete
- Quick Links bookmarks
- Light / Dark mode toggle

## Challenges Implemented
1. Light / Dark mode
2. Custom name in greeting
3. Prevent duplicate tasks (case-insensitive)
4. Sort tasks (A→Z, Z→A, Done last)

## Code Conventions
- BEM-style class names (`.panel__header`, `.todo__item--done`)
- CSS custom properties for all colors and spacing
- All JS in strict mode, no global pollution
- `Store.get/set` helpers wrap LocalStorage with try/catch
