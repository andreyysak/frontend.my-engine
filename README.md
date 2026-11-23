# My Engine

A web app for keeping track of your vehicles: add cars of different types with their specs, follow maintenance schedules and reminders, and log fuel records and trips.

The UI follows the Telegram design system and its dark blue color palette.

> **Status: work in progress.** The project is at an early stage. It focuses on the UI kit, layout and a mock data layer. Most pages are still stubs, and there is no backend yet (Firebase is planned).

## What works now

- App shell: routing, main layout with header navigation and a mobile burger menu with a drawer, auth layout and a login page
- Analytics page with KPI cards (including change versus the previous period) and stats
- Reusable UI kit: button, input, textarea, select, checkbox, switch, tabs, segmented control, dropdown, modal, confirm dialog, drawer, toast, table, date picker, badge, chip, avatar, card, skeleton, progress bar, empty state and more
- Data access layer (`getCars()`-style functions) that returns mock data, so Firebase can replace it later without touching components
- Server-state handling with TanStack Query and client state with Zustand (selected car, analytics)
- Typed models for cars, fuel records, trips, maintenance, reminders and KPIs
- Strict TypeScript, ESLint and Prettier setup

## Planned

- Garage and car details pages
- Maintenance schedule and reminders
- Fuel and trip logging
- Settings
- Firebase backend (Auth and Firestore)
- Tests (unit, integration, e2e)

## Tech stack

- [React](https://react.dev) 19 and TypeScript
- [Vite](https://vite.dev)
- [React Router](https://reactrouter.com)
- [TanStack Query](https://tanstack.com/query)
- [Zustand](https://zustand.docs.pmnd.rs)
- SCSS
- ESLint (typescript-eslint, react-hooks) and Prettier

## Getting started

Requirements: Node.js 24 and npm.

```bash
git clone https://github.com/andreyysak/frontend.my-engine.git
cd frontend.my-engine
npm install
npm run dev
```

No environment variables are needed yet.

## Scripts

| Command                | Description                          |
| ---------------------- | ------------------------------------ |
| `npm run dev`          | Start the Vite dev server            |
| `npm run build`        | Type-check and build for production  |
| `npm run preview`      | Preview the production build locally |
| `npm run lint`         | Lint the code with ESLint            |
| `npm run lint:fix`     | Lint and auto-fix issues             |
| `npm run format`       | Format the code with Prettier        |
| `npm run format:check` | Check formatting without changes     |

## Project structure

```text
src/
├── app/            # providers, router, layouts
├── pages/          # route-level pages
├── features/       # cars, analytics (queries, stores, components)
├── shared/         # UI kit, API layer, types, hooks, utils, styles
└── mocks/          # mock data for cars, fuel, trips, maintenance, reminders, KPIs
```

## Author

Andrii Sak — frontend developer (React, Next.js, Vue).
[LinkedIn](https://www.linkedin.com/in/andrii-sak-4a3839329/) · [GitHub](https://github.com/andreyysak)
