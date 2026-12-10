import { Outlet } from 'react-router';

/**
 * The page frame every route renders inside (a "layout route").
 *
 *   ┌──────────────────────────────┐
 *   │ header (full width)          │
 *   ├────────┬─────────────────────┤
 *   │ aside  │ <Outlet /> (page)   │
 *   └────────┴─────────────────────┘
 *
 * The header and sidebar are empty frames for now: the sidebar nav arrives in PR 13 and
 * the header content in PRs 15–17. Routes nested under this layout render at <Outlet />.
 */
export function AppShell() {
  return (
    <div className="grid h-full grid-cols-[5rem_1fr] grid-rows-[auto_1fr] gap-4 p-4">
      <header className="col-span-2 h-16 rounded-2xl bg-surface shadow-card" />

      <aside aria-label="Sidebar" className="rounded-2xl bg-surface shadow-card" />

      {/* min-w-0 / min-h-0 let this grid cell shrink below its content size, so wide or tall
          pages scroll inside the cell instead of stretching the whole layout */}
      <div className="min-h-0 min-w-0 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
