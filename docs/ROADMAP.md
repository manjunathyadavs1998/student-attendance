# Roadmap

Each line is **one PR** (≤ 5 files, ≤ ~200 lines). Do them in order; each PR ticks its own box.
Concepts in *italics* are the React/tooling ideas that PR practises.

## Phase 0: Foundation

- [x] 01a `docs/project-rules`: CLAUDE.md + `next-pr` skill
- [x] 01b `docs/roadmap`: this roadmap
- [x] 01c `docs/design-notes`: styling findings, layout, tokens, typography
- [x] 01d `chore/gitattributes`: enforce LF line endings (Windows checkout)
- [x] 02a `chore/vite-skeleton`: Vite 7 + React 19 + TS 6, no config yet, renders "Attendly" (*createRoot, StrictMode*)
  - Vite **7** + `rollup` → `@rollup/wasm-node` override on purpose: Windows Application Control
    blocks native `.node` bindings (Vite 8's Rolldown, native Rollup). Don't upgrade without testing.
  - TypeScript pinned to 6.0.x: typescript-eslint supports `<6.1`.
- [x] 02b `chore/vite-react-plugin`: `vite.config.ts` with `@vitejs/plugin-react` (Fast Refresh) + extract `App.tsx`
- [x] 03 `chore/eslint-prettier`: flat ESLint (react-hooks, refresh), Prettier, `lint`/`format`/`typecheck` scripts
- [x] 04 `chore/path-alias`: `@/` alias in tsconfig + vite, `lib/utils.ts` with `cn()`
- [x] 05a `chore/tailwind-config`: install Tailwind v3 + PostCSS + autoprefixer, `tailwind.config.ts`, `postcss.config.js`
- [x] 05b `chore/tailwind-styles`: `src/styles/index.css` with `@tailwind` directives, imported in `main.tsx`, first utility classes
- [x] 06 `style/design-tokens`: CSS variables + Tailwind colour/radius/shadow mapping
- [x] 07 `style/google-sans`: load Google Sans, set as default sans font
- [x] 08a `chore/shadcn-init`: `components.json`, shadcn role vars → our tokens, `brand-strong`, `tailwindcss-animate`
- [x] 08b `feat/button`: shadcn `Button` (cva variants) via the CLI, first use in `App`
- [x] 09a `test/vitest-setup`: Vitest 5 + RTL + jest-dom + jsdom, `test`/`test:run` scripts, first tests for `cn()`
- [x] 09b `test/app-render`: first component tests: `App` render, and `Button` interactions with RTL + user-event
- [x] 10 `ci/github-actions`: lint, typecheck, format check, test, build on every PR and push to `main`

## Phase 1: App shell

- [x] 11a `feat/router`: react-router v7, `BrowserRouter` in `main.tsx`, `<Routes>` in `App` with one route (*declarative routing, MemoryRouter in tests*)
- [x] 11b `feat/placeholder-pages`: `PlaceholderPage` + routes for students, classes, attendance, analytics, reports, settings
- [x] 12 `feat/app-shell-layout`: AppShell grid with `<Outlet/>` (*composition, children*)
- [x] 13a `feat/sidebar-nav`: icon rail with `NavLink` active state (`lucide-react` icons)
- [x] 13b `feat/sidebar-tooltips`: shadcn Tooltip showing each page name on hover/focus
- [x] 14 `feat/ui-store`: Zustand store for sidebar collapse, persisted (*Zustand, persist*)
- [x] 15 `feat/header-brand`: logo tile + title/subtitle
- [x] 16 `feat/header-notifications`: bell with unread dot
- [x] 17 `feat/header-user-menu`: Avatar + DropdownMenu (*Radix, controlled/uncontrolled*)
- [x] 18 `feat/page-header`: reusable `PageHeader` ("Attendance Overview")
- [x] 19a `feat/error-boundary`: ErrorBoundary around the routed page (*error boundaries, class component*)
- [x] 19b `feat/not-found`: NotFound route for unknown paths

## Phase 2: Data layer (mock API)

- [x] 20 `feat/domain-types`: `Student`, `ClassRoom`, `AttendanceRecord`, `AttendanceStatus`, DTOs
- [x] 21 `feat/mock-data-seed`: `mocks/data/classes.json`, `students.json` (12 classes, 10 students each)
- [x] 22 `feat/mock-attendance-gen`: deterministic attendance generator (seeded) for the last 30 days
- [x] 23 `chore/msw-setup`: MSW worker, start only in dev (*async bootstrap*)
- [x] 24 `feat/msw-classes-students`: handlers `GET /api/classes`, `GET /api/students`
- [x] 25 `feat/msw-attendance-stats`: handlers for summary, trend, class-wise, breakdown
- [x] 26 `feat/msw-attendance-records`: records (filter, sort, paginate) + at-risk
- [x] 27 `feat/api-client`: fetch wrapper, `ApiError`, `VITE_API_URL`, `.env.example`
- [x] 28 `feat/query-client`: TanStack Query provider + devtools (*context providers*)
- [x] 29 `feat/query-keys-classes`: query-key factory + `useClasses` (*useQuery*)

## Phase 3: Filters (Redux Toolkit)

- [x] 30 `feat/redux-store`: `configureStore`, Provider, typed `useAppDispatch`/`useAppSelector`
- [x] 31 `feat/filters-slice`: draft vs applied filters, `apply`/`reset` actions + tests (*reducers, immutability*)
- [x] 32 `feat/filter-class-section`: shadcn Select, wired to the draft filters
- [x] 33 `feat/filter-student-search`: Popover + Command combobox (*useDeferredValue*)
- [x] 34 `feat/use-debounce`: `useDebounce` hook + test (*custom hooks, useEffect cleanup*)
- [x] 35 `feat/filter-date-range`: Calendar range picker in a Popover (*date-fns*)
- [x] 36 `feat/filter-status`: status select
- [x] 37 `feat/filter-actions`: Apply / Reset buttons + FilterBar layout (*useId for labels*)

## Phase 4: KPI cards

- [x] 38 `feat/stat-card`: `StatCard` with icon tile, value, caption (*props, cva variants*)
- [x] 39 `feat/sparkline`: tiny Recharts bar sparkline
- [x] 40 `feat/summary-query`: `useAttendanceSummary(filters)` (*query keys with params*)
- [x] 41 `feat/kpi-row`: four KPI cards wired to data
- [x] 42 `feat/kpi-loading-error`: Skeleton + error/retry states (*isPending, isError, refetch*)
- [x] 43 `feat/number-format`: `formatNumber`/`formatPercent` with `Intl` + tests

## Phase 5: Charts

- [x] 44 `feat/chart-card`: `ChartCard` wrapper (title, subtitle, body)
- [x] 45 `feat/chart-theme`: shadcn `chart.tsx` + colour config from tokens
- [x] 46 `feat/trend-chart`: Attendance Trend line chart (present vs absent %)
- [x] 47 `feat/trend-tooltip`: custom tooltip matching the design
- [x] 48 `feat/classwise-chart`: bar chart, bars below threshold in coral (*derived data, useMemo*)
- [x] 49 `feat/breakdown-donut`: donut with centre label
- [x] 50 `feat/breakdown-legend`: legend with % and counts

## Phase 6: Student records table

- [x] 51 `feat/table-primitives`: shadcn Table + `StatusBadge`
- [x] 52 `feat/student-avatar`: initials avatar with deterministic colour
- [x] 53 `feat/records-query`: `useAttendanceRecords(params)` (*placeholderData: keepPreviousData*)
- [x] 54 `feat/records-table`: rows rendered from data
- [x] 55 `feat/records-search`: search box using `useDebounce` (*controlled inputs*)
- [x] 56 `feat/records-sort`: Sort-by dropdown (*useReducer for table state*)
- [x] 57 `feat/records-filter-popover`: quick filter popover
- [x] 58 `feat/records-pagination`: server-side pagination (*useTransition*)
- [x] 59 `feat/records-export`: CSV download of the current page (*useRef, Blob*)
- [x] 60 `feat/table-prefs-store`: persist page size + sort in Zustand

## Phase 7: Students requiring attention

- [x] 61 `feat/at-risk-query`: `useAtRiskStudents(threshold)`
- [x] 62 `feat/at-risk-item`: avatar + name + class + progress bar + %
- [x] 63 `feat/at-risk-card`: list card with empty state

## Phase 8: Dashboard assembly & polish

- [x] 64 `feat/dashboard-grid`: responsive grid matching the design
- [x] 65 `feat/use-media-query`: `useMediaQuery` (*useSyncExternalStore*)
- [x] 66 `feat/mobile-sidebar`: Sheet-based sidebar on small screens
- [x] 67 `feat/dark-theme`: dark tokens + toggle in Zustand (*useLayoutEffect to avoid flash*)
- [x] 68 `perf/lazy-routes`: `React.lazy` + `Suspense` per route
- [x] 69 `a11y/pass`: focus rings, aria labels, keyboard checks

## Phase 9: More pages (practise mutations and forms)

- [x] 70 `feat/students-page`: student roster, search and form dependencies
- [x] 71 `feat/school-writes`: validate student edits and daily marks
- [x] 72 `feat/student-form`: add/edit with react-hook-form + zod (*useActionState, useFormStatus*)
- [x] 73 `feat/mark-attendance`: per-row present/absent/late (*useMutation, optimistic updates, useOptimistic*)
- [x] 74 `feat/classes-page`: classroom rosters
- [x] 75 `feat/reports`: filtered reports and analytics
- [x] 76 `feat/settings`: attendance preferences (*useContext*)
- [x] 77 `refactor/school-queries`: share read logic with the local server
- [x] 78 `feat/local-api`: swap browser MSW for the persistent local backend
- [x] 79 `docs/local-workflow`: document and verify the local development workflow
- [x] 80 `feat/header-actions`: show attendance follow-ups from the bell and connect the account menu to settings
- [x] 81 `test/route-integration`: isolate cold route loading and verify attendance rollback and retry

---

## Local API contract

| Method & path | Query params | Returns |
|---|---|---|
| `GET /api/classes` | – | `ClassRoom[]` (`{ id, grade, section }`) |
| `GET /api/students` | `classId?, section?, q?` | `Student[]` |
| `POST /api/students` | JSON `{ name, rollNo, classId }` | saved Student |
| `PUT /api/students/:id` | JSON `{ name, rollNo, classId }` | updated Student |
| `GET /api/attendance/register` | `classId, date` | `{ student, status }[]` with null for unmarked |
| `PUT /api/attendance/marks` | JSON `{ studentId, date, status }` | saved AttendanceRecord |
| `GET /api/attendance/summary` | filters* | `{ total, present, absent, late, classes, spark: {present[],absent[],late[],total[]} }` |
| `GET /api/attendance/trend` | filters* | `{ date, presentPct, absentPct }[]` |
| `GET /api/attendance/class-wise` | filters* | `{ grade, avgPct }[]` |
| `GET /api/attendance/breakdown` | filters* | `{ status, count, pct }[]` |
| `GET /api/attendance/records` | filters*, `q, sort, page, pageSize` | `{ items: RecordRow[], total, page, pageSize }` |
| `GET /api/students/at-risk` | `threshold=75` | `{ student, classLabel, pct }[]` |

\* filters = `classId, section, studentId, from, to, status` (all optional, ISO dates).

## React concept map (where each is practised)

| Concept | PR |
|---|---|
| useState, props, composition | 12, 15, 38 |
| useEffect + cleanup | 34 |
| useRef | 59 |
| useMemo / useCallback | 48, 56 |
| useReducer | 56 |
| useContext | 28 (providers), Phase 9 |
| useId | 37 |
| useDeferredValue | 33 |
| useTransition | 58 |
| useLayoutEffect | 67 |
| useSyncExternalStore | 65 |
| useOptimistic, useActionState, useFormStatus | Phase 9 |
| Custom hooks | 29, 34, 40, 65 |
| Suspense + lazy | 68 |
| Error boundaries | 19 |
| TanStack Query (useQuery, keys, placeholderData, mutations) | 29, 40, 53, Phase 9 |
| Redux Toolkit (slice, selectors, typed hooks) | 30, 31 |
| Zustand (store, persist, selectors) | 14, 60, 67 |
