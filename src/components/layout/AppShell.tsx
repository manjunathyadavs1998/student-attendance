import { Outlet, useLocation } from 'react-router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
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
  const { pathname } = useLocation();

  return (
    <div className="grid h-dvh grid-cols-[5rem_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-4 p-4">
      <Header className="col-span-2" />

      <Sidebar />

      {/* min-w-0 / min-h-0 let this grid cell shrink below its content size, so wide or tall
          pages scroll inside the cell instead of stretching the whole layout */}
      <div className="min-h-0 min-w-0 overflow-y-auto">
        {/* Only the page is guarded: the header and sidebar stay usable if a page crashes.
            `key={pathname}` gives each route its own boundary instance, so navigating away
            from a crashed page clears the error instead of keeping the fallback on screen. */}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </div>
    </div>
  );
}
