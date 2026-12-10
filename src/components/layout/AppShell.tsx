import { Outlet } from 'react-router';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/**
 * The page frame every route renders inside (a "layout route").
 *
 *   ┌──────────────────────────────┐
 *   │ header (full width)          │
 *   ├────────┬─────────────────────┤
 *   │ aside  │ <Outlet /> (page)   │
 *   └────────┴─────────────────────┘
 *
 * Routes nested under this layout render at <Outlet />.
 */
export function AppShell() {
  return (
    <div className="grid h-full grid-cols-[5rem_1fr] grid-rows-[auto_1fr] gap-4 p-4">
      <Header className="col-span-2" />

      <Sidebar />

      {/* min-w-0 / min-h-0 let this grid cell shrink below its content size, so wide or tall
          pages scroll inside the cell instead of stretching the whole layout */}
      <div className="min-h-0 min-w-0 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
