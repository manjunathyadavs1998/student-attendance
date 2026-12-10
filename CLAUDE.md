# Attendly — project rules

Student attendance dashboard built to **practise React**. The design reference is
`docs/design/attendly-dashboard.png`; the PR-by-PR plan is `docs/ROADMAP.md`;
styling findings and tokens are in `docs/DESIGN_NOTES.md`.

## Golden rule: micro PRs

- One roadmap item = one branch = one PR. Never bundle two items.
- **≤ 5 files and ≤ ~200 changed lines per PR.** Generated files
  (`package-lock.json`, shadcn-generated `components/ui/*` when unmodified) are
  listed in the PR but don't count toward the limit.
- No drive-by refactors. If something unrelated needs fixing, add it to the
  roadmap as its own item.
- **Local review first:** make the change on a branch and leave it **uncommitted**.
  The owner reviews the working tree; commit, push and open the PR only after they
  explicitly approve. The owner merges on GitHub.
- Don't start the next item until the previous PR is merged into `main`.
  **Never stack branches.**
- Branch from fresh `main`: `git switch main && git pull`.
- Branch names: `<type>/<short-slug>` (e.g. `feat/sidebar-nav`, `chore/eslint`).
- Commits and PR titles follow Conventional Commits:
  `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`, `style:`, `ci:`.
- Every PR body has: **What**, **Why**, **React concepts practised**,
  **How to verify**, and a checklist ticked from `npm run lint`,
  `npm run typecheck`, `npm test`, `npm run build` (once those scripts exist).

## Machine constraints (Windows ARM64 dev box)

- Windows Application Control **blocks native `.node` binaries**. That's why we use
  **Vite 7** + `rollup` → `@rollup/wasm-node` override (not Vite 8/Rolldown),
  **Tailwind v3** (v4's engine is native), `@vitejs/plugin-react` v5 (Babel).
  Check every new package for native bindings before keeping it.
- TypeScript stays on 6.0.x (typescript-eslint supports `<6.1`).
- After changes to `tailwind.config.ts`, `postcss.config.js`, `vite.config.ts` or new
  packages, a running `npm run dev` must be restarted (stale config otherwise).

## Tech stack (don't swap without asking)

| Concern | Choice |
|---|---|
| Build | Vite + React 19 + TypeScript (strict) |
| Styling | Tailwind CSS **v3** + PostCSS + autoprefixer, `tailwindcss-animate` |
| Components | shadcn/ui (Radix primitives), `cn()` = `clsx` + `tailwind-merge`, `class-variance-authority` |
| Font | **Google Sans** everywhere (Google Fonts), system sans fallback |
| Icons | `lucide-react` |
| Charts | Recharts (via shadcn `chart.tsx`) |
| Routing | `react-router` v7 (library/declarative mode) |
| Server state | TanStack Query v5 |
| Shared client state | Redux Toolkit + react-redux — **dashboard filters only** |
| UI state | Zustand — sidebar, theme, table preferences (persisted) |
| Forms | react-hook-form + zod |
| Mock API | MSW (Mock Service Worker) serving JSON fixtures |
| Dates | date-fns |
| Quality | ESLint (flat config), Prettier, Vitest + React Testing Library |

### State ownership — the one rule that keeps three state libraries sane

- Data from `/api/*` → **TanStack Query only**. Never copy query data into Redux/Zustand.
- Dashboard filters (class, section, student, date range, status) → **Redux slice**.
  Query keys include the *applied* filters, so changing filters refetches.
- Pure UI preferences → **Zustand** (with `persist` where it makes sense).
- Local, single-component state → `useState` / `useReducer`.

## Folder structure

```
src/
  app/            providers, router, redux store, query client
  components/
    ui/           shadcn components (generated, lightly edited)
    layout/       AppShell, Sidebar, Header
    common/       app-wide pieces (StatCard, ChartCard, EmptyState…)
  features/
    <feature>/    api/ (fetchers + query hooks), components/, hooks/, *.slice.ts, *.store.ts
  hooks/          shared custom hooks (useDebounce, useMediaQuery…)
  lib/            utils (cn), api client, formatters
  mocks/          MSW: browser.ts, handlers/, data/*.json
  types/          shared domain types
  styles/         index.css (tokens + base)
```

Imports use the `@/` alias. Feature folders don't import from each other's
internals — share through `components/common`, `hooks`, `lib` or `types`.

## Styling rules

- Use **semantic tokens only** (`bg-surface`, `text-t2`, `bg-brand/10`,
  `text-present`…). No raw hex or default Tailwind palette colours
  (`bg-red-500`) in components. Tokens are RGB triplets in CSS variables, mapped
  in `tailwind.config.js` as `rgb(var(--x) / <alpha-value>)` so opacity
  modifiers work.
- Light theme first (matches the design); `html.dark` overrides the same variables.
- Status colours mean the same thing everywhere: `present` = green,
  `absent` = coral, `late` = amber.
- One styling system: Tailwind utilities + tokens. No per-feature `.css` files.
  Global CSS lives only in `src/styles/index.css`.
- Use `cn()` to merge classes and `cva` for component variants.

## API rules

- All HTTP goes through `src/lib/api-client.ts` (base URL from `VITE_API_URL`, default `/api`).
- Endpoints are REST under `/api/*`, documented in `docs/ROADMAP.md` (API contract section).
  MSW handlers implement exactly that contract, so the real backend can replace
  MSW later with no component changes.
- Query keys come from a single factory per feature (`studentKeys.list(filters)`).

## React practice rules

- Prefer function components + hooks; no class components except the ErrorBoundary.
- Each PR should name the React concepts it practises (see the concept map in the roadmap).
- Don't add `useMemo`/`useCallback` without a reason; when you do, say why in a comment.
- Write custom hooks when logic is reused or when it makes a component easier to read.

## Testing

- Vitest + RTL. Test behaviour, not implementation details.
- Redux slices, Zustand stores, custom hooks and formatters get unit tests.
- Components with logic (filters, table sorting) get RTL tests using MSW handlers.
