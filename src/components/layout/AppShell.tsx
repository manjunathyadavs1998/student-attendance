import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { Header } from './Header';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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
  const mobile = useMediaQuery('(max-width: 767px)');

  return (
    <div className="grid h-dvh grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-2 p-2 md:grid-cols-[5rem_minmax(0,1fr)] md:gap-4 md:p-4">
      <a
        href="#page-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:p-3"
      >
        Skip to content
      </a>
      <Header className="md:col-span-2" mobile={mobile} />
      {!mobile && <Sidebar />}

      {/* min-w-0 / min-h-0 let this grid cell shrink below its content size, so wide or tall
          pages scroll inside the cell instead of stretching the whole layout */}
      <div id="page-content" tabIndex={-1} className="min-h-0 min-w-0 overflow-y-auto">
        {/* Only the page is guarded: the header and sidebar stay usable if a page crashes.
            `key={pathname}` gives each route its own boundary instance, so navigating away
            from a crashed page clears the error instead of keeping the fallback on screen. */}
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<p role="status">Loading page…</p>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
}
