# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**My Engine** — a frontend app for tracking vehicles: add cars of different types with their specs, track and remind about maintenance (ТО), log fuel records and trips. Node v24.14.0.

Current stage: **no backend** — the focus is markup/layout (верстка) and **mock data**. Don't introduce API clients or server code unless asked.

Planned backend: **Firebase** (Auth + Firestore, Cloud Functions/FCM for reminders later). There will be **no REST API backend**. Until Firebase is wired in, keep data access behind a separate layer (functions like `getCars()` / `addFuelLog()`) that returns mock data, with types in `src/shared/types`, so swapping in Firestore only replaces that layer and components stay untouched.

## Tasks / tickets

Tickets and task descriptions live in Jira (project "MyEngine", issue keys `SCRUM-*`). The link is intentionally not stored here because the repository is public; ask the owner for it if needed.

- Epics are the stages ("Етап N · ..."), issues are children of an epic. The ticket number from the old plan stays in the title (`2.01 Button: ...`, tests are `Т.NN`).
- Issue types: Feature → Story, Tech and Tests → Task. Labels: `dev`/`design` plus an area label (`ui-kit`, `layout`, `analytics`, `garage`, `maintenance`, `fuel`, `trips`, `auth`, `settings`, `polish`, `tests`).
- Each ticket carries a detailed description (what to do, dependencies, acceptance criteria), so Jira is the source of truth.
- Notion is kept only as an archive of the original plan and is no longer updated.

## Working agreement

- The owner writes the application code themselves. Do not implement features/components unprompted.
- Do not write code comments (applies to all files, including SCSS and config).
- Keep this CLAUDE.md up to date: update it whenever structure, aliases, tooling or conventions change.
- Claude's tasks, **only when explicitly requested**:
  - Build the SCSS design system (Telegram-style design system and color palette, **excluding** Liquid Glass).
  - Later: custom components.
  - Later: writing tests (no test runner is configured yet).

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build` (type-check, then bundle)
- `npm run lint` — ESLint over the repo (`lint:fix` to auto-fix)
- `npm run format` / `npm run format:check` — Prettier write / check
- `npm run preview` — serve the production build

No test script exists yet.

## Tests and git

Planned test levels: **unit, integration, ui, e2e** (no runner chosen or installed yet). Test files are committed; test outputs (`coverage`, `test-results`, `playwright-report`, `blob-report`, `.vitest`, screenshot actual/diff) are gitignored.

Commits and PR descriptions must not carry any Claude attribution: no `Co-Authored-By: Claude ...` trailer, no "Generated with Claude Code" line. Commit messages follow the existing style (`feat: ...`, `fix: ...`, `chore: ...`, `refactor: ...`).

Environment files `.env`, `.env.*` (dev/stage/prod) are gitignored; only `.env.example` is committed. Keep `.env.example` in sync when adding variables.

## Stack / config notes

- React 19 + TypeScript 6 + Vite 8 (`@vitejs/plugin-react`), ESM (`"type": "module"`).
- `tsconfig.app.json` is strict about hygiene: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (use `import type` for types), `erasableSyntaxOnly` (no enums, namespaces, or constructor parameter properties).
- ESLint flat config (`eslint.config.js`): typescript-eslint recommended + react-hooks + react-refresh (components-only exports in component files) + `eslint-config-prettier` (last, disables formatting rules).
- Prettier (`.prettierrc.json`): no semicolons, single quotes, trailing commas, 100 columns, LF. Ignored paths in `.prettierignore`. Run `npm run format` before finishing work.
- Entry: `index.html` → `src/main.tsx` (imports `@styles/main.scss`).

## Path aliases

Defined in two places that must be kept in sync: `resolve.alias` in `vite.config.ts` and `paths` in `tsconfig.app.json`.

`@` → `src`, `@shared` → `src/shared`, `@assets` → `src/shared/assets`, `@styles` → `src/shared/assets/styles`, `@mocks` → `src/mocks`, `@api` → `src/shared/api`.

Shared code lives in `src/shared` (`api`, `assets/{fonts,img,styles}`, `components`, `types`, `utils`).

UI kit components live in `src/shared/components/ui/<name>` (`index.tsx` + `index.scss`, BEM block named after the folder). `CoreButton` (`ui/core-button`): extends native `<button>` props, `variant` (`primary` | `secondary` | `ghost` | `danger`, default `primary`), `size` (`sm` | `md` | `lg`, default `md`), `icon`, `loading` (spinner, disables the button), `fullWidth`; `type` defaults to `button`; without `children` it renders as a square icon-only button. `CoreInput` (`ui/core-input`): extends native `<input>` props (native `size` is replaced), `size` (`sm` | `md` | `lg`, same heights as `CoreButton`), `icon` (leading), `suffix` (trailing, e.g. units), `hint`, `error` (`true` for the red state only, a string also shows the message instead of `hint`), `rounded`; `className` goes to the wrapper, the rest to the `<input>`; the message is linked via `aria-describedby`, `id` falls back to `useId()`. Label is not part of it (planned `FormField`). The header search uses it (`header__search`).

Other UI kit components in `ui/`: `IconButton`, `Textarea`, `FormField` (render-prop children giving `id`/`aria-*` to the control), `Checkbox`, `Switch`, `Select`, `DatePicker` (native `type="date"` via `CoreInput`), `SegmentedControl<T>`, `Card`, `ListItem` + `ListGroup`, `Badge`, `Chip`, `ProgressBar`, `Avatar` (used in the header), `Divider`, `EmptyState`, `Skeleton`, `Modal` (portal, focus trap), `Drawer` (side panel, same a11y as `Modal`; used for the mobile menu in the header), `ConfirmDialog`, `Dropdown`, `Tabs<T>`, `Table<T>`, `PageHeader`, `BarChart` (HTML/CSS bars with y-axis ticks, hover/focus tooltip, `activeKey`, `compactCount` keeps only the last N bars below `sm`), `DonutChart` (SVG ring with legend, value and percent per segment, optional `center` content; percentages via `getPercentages` in `@shared/utils/get-percentages.ts`, largest remainder so they sum to 100), `LineChart` (SVG line and area with HTML points, nice y-axis range not starting from zero via `getValueScale()` in `@shared/utils/chart-scale.ts` (also `getNiceStep`, shared with `BarChart`), hover/focus tooltip, `maxLabels` x labels), `Toast` (`ToastProvider` is in `AppProviders`; `useToast` lives in `ui/toast/toast-context.ts`). Shared helpers: `cx` (`@shared/utils/cx`), formatters `formatNumber`, `formatCurrency` (₴), `formatDate`, `formatShortDate`, `toIsoDate` (local `YYYY-MM-DD`) in `@shared/utils/format.ts` (numbers in `uk-UA`, dates in `en`), `useOutsideClick` (`src/shared/hooks`), UI types (`PaletteColor`, `StatusVariant`, `ControlSize`) in `src/shared/types/ui`.

## App structure / state

- `src/app` holds only global app setup: `router`, `layouts`, `providers` (`QueryProvider`, composed in `AppProviders` and wrapped around the router in `App.tsx`). No domain logic or data in `app`.
- `src/features/<name>` is one module per feature (`components`, `store`, `queries`, `hooks`), exposed through its `index.ts`; other code imports only from `@/features/<name>`.
- `src/features/cars` is the base feature that other features may import: `useCars()` (TanStack Query over `getCars()` from `@api`, key `carsKeys.all`), `useCar(id)` (`getCarById`, key `carsKeys.byId(id)`), `useSelectedCarStore` (Zustand, holds only `selectedCarId`), `useSelectedCar()` (derives `car` from the list: selected id, else the first car, else `null`), `useRemindersDue(carId | 'all')` (all enabled reminders with derived status and `car`, sorted by urgency, type `CarReminderDue`, key `remindersDueKeys`) `getCarTitle()`, `CarSelect` (`Select` of cars, `includeAll` adds an "All cars" option with value `'all'`) `OverdueBanner` (`carId`; renders nothing without overdue items, links to `/maintenance?car=...`; shown on the analytics and car pages) and `ReminderRow` (one maintenance item: title, optional car, status `Badge`, `ProgressBar`, remaining km/days; used on the analytics, maintenance and car pages). Mutations `useAddCar()`, `useUpdateCar()`, `useDeleteCar()` (`cars/queries/cars.mutations.ts`) invalidate `carsKeys.all` and `remindersDueKeys.all`.
- `src/features/maintenance` holds the maintenance UI: `MaintenanceReminders` (`carId`, card with `ReminderRow`s from `useRemindersDue()`, skeleton and empty states), used on `/maintenance`; the car filter lives in the `car` search param via `useMaintenanceCar()` (default all cars). `MaintenanceHistory` (`carId`) is a `Table` of completed services from `useMaintenanceHistory()` (records with `car`, newest first, key `maintenanceKeys`). `MaintenanceFormModal` (`open`, `onClose`, optional `carId`) adds a service record: model and pure `validateMaintenanceForm(values, { today, minOdometer })` in `features/maintenance/model/maintenance-form.ts` (car and type required, date not in the future, odometer not below the car's previous record), state in `useMaintenanceForm(initial, resolveContext)`; `useAddMaintenance()` saves via `addMaintenance()`, raises the car `mileage` if the odometer is higher, and invalidates maintenance, reminders and cars keys. The form's "Next service" fields (every N km / months) show the current reminder interval as placeholders; empty fields keep the current value per field (`resolveServiceInterval()`), a live preview shows the next due odometer/date (`getNextServicePreview()`), and the interval is saved only when something was entered.
- `src/features/fuel` holds the fuel UI: `useFuelRecords(carId | 'all')` (fuel logs with `car`, newest first, key `fuelKeys`) and `FuelLogTable` (`records`, `loading`, `stale`, `showCar`, `empty`; date, amount in L or kWh with a "Full" badge, unit price, total, odometer, station). `FuelLog` has an optional `station`. `FuelFilters` + `useFuelFilters()` keep the car and period in URL params (`car`, `period` = `all` | `month` (30 days) | `quarter` | `year` (rolling) | `custom` with `from` / `to`); the range comes from the pure `getPeriodRange()` and is applied with `filterByRange()` (`features/fuel/model/fuel-filters.ts`); the page shows a reset `EmptyState` when filters hide everything. `FuelFormModal` (`open`, `onClose`, optional `carId`) adds a refuel or a charge: the record kind and fuel choices follow the car powertrain (`POWERTRAIN_LOG_KINDS` / `POWERTRAIN_FUELS`, `applyCar()`), model in `features/fuel/model/fuel-form.ts` (`createFuelForm`, `validateFuelForm(values, { today, minOdometer })` (amount and price > 0, date not in the future, odometer not below the car's previous record up to that date), `applyFuelFieldChange()` (amount/price recalc the total, an entered total recalcs the price, or the amount when no amount yet), `getTotal`, `toFuelLogPayload`), state in `useFuelForm(initial, resolveContext)`; `useAddFuelLog()` saves via `addFuelLog()`, raises the car `mileage` if needed and invalidates fuel, cars and reminders keys. Labels `LIQUID_FUEL_LABELS`, `FUEL_LOG_KIND_LABELS` are in `@shared/types`. Fuel stats are pure functions in `features/fuel/model/fuel-stats.ts` (`getAverageConsumption` (L/100 km between consecutive full tanks per car, partial refuels add to the next full one), `getMonthCost`, `getAveragePricePerLiter` (weighted by liters), `getFuelKpis()` returning `Kpi[]`, cards without data are skipped); `getConsumptionSegments()` gives one point per full tank for `FuelConsumptionChart` (asks to choose one car when several are mixed), `getPriceSeries()` (refuels of the most frequent fuel type, chronological) feeds `FuelPriceChart`; the fuel page renders them with `AnalyticsKpi` (exported from `@/features/analytics`) over the filtered records.
- `src/features/trips` holds the trips UI: `useTripRecords(carId | 'all')` (trips with `car`, newest first, key `tripsKeys`), car filter in the `car` search param via `useTripsCar()`, `TripLogTable` (date, car, route, distance, duration; `onSelect` row click). `Trip` has optional `duration` (minutes) and `note`; `formatDuration()` is in `@shared/utils/format.ts`.
- `src/features/garage` holds the garage and car page UI (`CarCard`, `GarageGrid` / `GarageGridSkeleton` (responsive `auto-fill` grid, next maintenance per car from `useRemindersDue('all')`), `CarHeader` / `CarHeaderSkeleton` (breadcrumbs, title, type and mileage, actions `Dropdown`), `CarSpecs` (Telegram Settings style `ListGroup` of specs matching the powertrain, empty values as `—`, VIN grouped 3-6-8 in monospace), deleting from the car page goes through `ConfirmDialog` and `useDeleteCar()` (invalidation is not awaited, so the page navigates to `/garage` before refetching), resets `selectedCarId` and the analytics `carId` if they pointed at the deleted car; `CarTabs` (Overview / Maintenance / Fuel / Trips; active tab in the `tab` search param via `useCarTab()`, pushed to history so back works; `panels` prop lets the page inject tab content, so `garage` does not import other features; the car page passes the Maintenance tab (reminders, history, add record); Fuel and Trips are placeholders until stages 7-8), `GarageFilters` (type `SegmentedControl` + search); filter state lives in URL search params (`type`, `q`) via `useGarageFilters()`, filtering is the pure `filterCars()`). The car form (`CarForm`) uses controlled fields without a form library: string values in `CarFormValues` (`features/garage/model/car-form.ts`, with `EMPTY_CAR_FORM`, `fromCar()`, `toCarPayload()`; `applyFieldChange()` clears incompatible fields when powertrain or type changes, and `toCarPayload()` sets fields of another powertrain to `undefined` (explicitly, so `updateCar()`'s merge clears them); motorcycles have no drive choice). Validation is the pure `validateCarForm(values, currentYear?)` in `features/garage/model/validate-car-form.ts` (required brand/model/year/mileage, year 1900..current, mileage 0..2 000 000, optional positive specs, VIN 17 chars without I/O/Q); `useCarForm().submit(onValid)` shows errors after the first submit and calls `onValid` with the `Car` payload only when valid). `CarFormModal` (`open`, `onClose`, optional `car` for edit mode via `useUpdateCar()`) mounts the form only while open, so every opening starts fresh; it saves via `useAddCar()`, shows a `Toast` and blocks closing while pending, state in `useCarForm()`; `CarForm` renders a `<form id>` so the submit button can live outside it (modal footer). The garage page distinguishes "no cars at all" from "nothing matches the filters" (`EmptyState` with reset); car type icons and colours are in `features/garage/constants.ts`. Display names for car enums are `CAR_TYPE_LABELS`, `POWERTRAIN_LABELS`, `GEARBOX_LABELS`, `DRIVE_LABELS` in `@shared/types`.
- State split: server data (cars, fuel, trips, ...) goes through TanStack Query on top of the `@api` layer; client UI state goes into Zustand. Mutations should invalidate the matching `carsKeys`-style query key.
- Routes (`src/app/router/router.tsx`, all children of `MainLayout`): `/` (`AnalyticsPage`), `/garage`, `/garage/:carId`, `/maintenance`, `/fuel`, `/trips`, `/settings`, `*` (`NotFoundPage`). Pages live in `src/pages/<name>` (`index.tsx` + `index.scss`, BEM block named after the folder); most are empty stubs for now. `Header` navigation uses `NavLink`.
- `/garage/:carId` (`CarDetailsPage`) loads the car with `useCar(carId)`; a missing car (`null`) or an error shows an `EmptyState` with a way back to the garage.
- `Car` has no `name`; the display title is built from `brand`, `model`, `year`. Optional `vin` and `battery` (`capacity` kWh, `range` km); `hasCombustionEngine(powertrain)` / `hasTractionBattery(powertrain)` in `@shared/types` decide which spec fields apply (electric: battery only, PHEV: both).

## Data layer / mocks

- `src/mocks` holds the mock data, one folder per entity (`car`, `fuel`, `trip`, `maintenance`, `reminder`, `kpi`, `expense`), re-exported from `src/mocks/index.ts` (`cars`, `fuels`, `trips`, `maintenances`, `reminders`, `kpis` / `kpisByCar`, `monthlyExpensesByCar`). All mock data is in English for now.
- `src/shared/api` is the data access layer, one folder per entity, re-exported from `src/shared/api/index.ts`. Components call only these functions and never import `@/mocks` directly, so swapping in Firestore only replaces this layer.
- Read functions: `getCars()`, `getCarById(id)` (returns `null` when not found), `getFuelLogs(carId)`, `getTrips(carId)`, `getMaintenance(carId)`, `getReminders(carId?)` (all reminders when `carId` is omitted), write `saveReminderInterval(carId, type, interval)` (updates the reminder for that car and type or creates one, enables it, default `notifyBefore` 10% of the distance up to 1000 km and 30 days), `getKpis(carId | 'all')`, `getMonthlyExpenses(carId | 'all', months = 12)` (pre-aggregated per month and `ExpenseCategory`: `fuel` / `maintenance` / `repair` / `other`; `'all'` sums the cars).
- Every function is async and awaits `delay()` from `src/shared/utils/delay.ts` (random 300-800 ms) so loading states are visible.
- Reminder status (`ok` / `soon` / `overdue`) is not stored in mocks: it is derived from the latest `Maintenance` per type, the reminder `interval` / `notifyBefore` and the car `mileage` by `getReminderDue()` in `src/shared/utils/reminder-due.ts` (also `compareReminderDue` for sorting overdue first then by `progress`, and `REMINDER_STATUS_VARIANT` / `REMINDER_STATUS_LABELS`). `ReminderDue.progress` is the share of the interval used (max of distance and time). Maintenance type display names are `MAINTENANCE_TYPE_LABELS` in `@shared/types`.
- The analytics page shows the upcoming maintenance block (`AnalyticsMaintenanceReminder`, the first 4 `ReminderRow`s of `useRemindersDue()` for the selected car or all cars), the monthly expenses bar chart (`AnalyticsExpensesChart`, query key `expensesKeys`) and the expenses by category donut (`AnalyticsExpensesBreakdown`, same query; category names and colours are `EXPENSE_CATEGORY_LABELS` / `EXPENSE_CATEGORY_COLORS` in `@shared/types`) and the recent events feed (`AnalyticsRecentEvents`: fuel logs, trips and maintenance merged by `getRecentEvents()` into a `RecentEvent` union, newest 10, query key `recentEventsKeys`).
- Charts are drawn without a chart library (decision from 4.07): bars in HTML/CSS, rings in SVG, colours only from `$theme` palette names.

## Styling / design system

The app is **desktop-first** (mobile is secondary): prefer `down()` for small-screen overrides.

Telegram-style dark-blue ("Night Blue") theme, no Liquid Glass. SCSS via `sass`.

- `src/shared/assets` is the global entry: pulls in fonts, reset, typography and emits `:root` CSS custom properties (`--color-*`, `--radius-*`, `--space-*`, `--shadow-*`) generated from the maps in `base/_vars.scss`.
- `base/_vars.scss` holds all tokens (`$theme` colour map, `$radius`, `$spacing`, `$font-size`, `$font-weight`, `$shadow`, `$breakpoints`, `$container-width`, `$z`) and accessor functions `color()`, `gradient()` (vertical gradient from `<name>-light` to `<name>`, e.g. `gradient('blue')`), `radius()`, `space()`, `fs()`, `fw()`, `shadow()`, `z()`. It must emit no CSS because it is injected everywhere. `color()` returns `var(--color-*)`.
- `core/_base.scss` (layout for `html` and `body`: `body` is the centered container with `max-width: $container-width` and safe-area padding; `html`/`body` are fixed to the viewport (`100dvh`, `overflow: hidden`) so the page never scrolls — scrolling must happen inside components (`#root` is `height: 100%`); there is no `main` element styling; also global thin scrollbars and `:focus-visible` ring), `core/_typography.scss` (fonts, headings, text utilities).
- `base/_mixins.scss` (`up`/`down`, `flex`, `center`, `truncate`, `surface`, `pressable`, `focus-ring`, ...).
- `vite.config.ts` injects `vars` and `mixins` into every `.scss` file via `css.preprocessorOptions.scss.additionalData`, so component styles use tokens and mixins without importing. This applies only to files Vite loads directly (component `.scss`, `main.scss`); partials pulled in via `@use` from `main.scss` (e.g. `core/*`) do not get the injection and must `@use '../base/vars' as *;` / mixins explicitly.
- `$theme` also contains the Telegram iOS icon palette (sampled from the Telegram mobile app): `blue`, `green`, `orange`, `cyan`, `red`, `gray`, `purple`, `indigo`, each with a `-light` variant for gradients. Surface colours (`bg`, `bg-secondary`) were also sampled from the app.
- New tokens go into `$theme` / the maps in `_vars.scss`; the `:root` variables follow automatically (add a new `@each` in `main.scss` for a new map category).
- Fonts: Inter (Light–Bold) in `src/shared/assets`, declared in `base/_fonts.scss` with `@assets/fonts` URLs (relative paths break because Vite resolves `url()` relative to the entry file).
