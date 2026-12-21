# React Admin Dashboard Template

**A production-ready admin dashboard built with React, TypeScript, Tailwind CSS, and Recharts.**

Dark mode, responsive sidebar, analytics charts, user management, products catalog, and authentication — ready to deploy.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000 — login with `admin@demo.com` / `password`.

Only those demo credentials are accepted; any other email or password shows an inline "Invalid email or password" error. The demo check runs in the browser and stores a flag in `localStorage` — it is for demonstration only. Replace `src/hooks/useAuth.tsx` with a real backend session/token check before production use.

## Features

- **Authentication** — login page with demo credentials, protected routes
- **Dashboard** — stat cards, revenue line chart, orders bar chart, recent users table
- **Analytics** — area chart, grouped bar chart, monthly breakdown table with AOV
- **Users** — searchable table with role/status badges
- **Products** — grid layout with category filter, search, stock indicators
- **Settings** — dark mode toggle, notification toggles, account form
- **Dark Mode** — persistent toggle, respects system preference
- **Responsive** — sidebar collapses on mobile, adapts to any screen
- **Accessibility** — semantic HTML, ARIA labels, keyboard navigation

## Tech Stack

React 18 · TypeScript · Tailwind CSS 3 · Recharts · React Router 6 · Lucide Icons · Vite

## Build

```bash
npm run build
```

Output in `dist/` — deploy to Vercel, Netlify, or any static host.

## Test

```bash
npm test        # Vitest + Testing Library: demo auth (valid/invalid login, logout, protected routes) and mobile sidebar toggle
npm run typecheck
```

## License

MIT

## Aspen Grove
Standalone product package (**MIT**). Meta mesh: [aspen-grove](https://github.com/AbsolutionAI/aspen-grove).  
Third-party: `THIRD_PARTY.md`. Run `make smoke`.
