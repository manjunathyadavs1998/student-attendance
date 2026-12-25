import { Route, Routes } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { useClasses } from '@/features/classes/api/useClasses';
import { ClassSectionFilter } from '@/features/filters/components/ClassSectionFilter';
import { DateRangeFilter } from '@/features/filters/components/DateRangeFilter';
import { StatusFilter } from '@/features/filters/components/StatusFilter';
import { StudentSearch } from '@/features/filters/components/StudentSearch';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';

// One entry per sidebar destination (PR 13). Paths are relative to "/".
const PLACEHOLDER_ROUTES = [
  { path: 'students', title: 'Students' },
  { path: 'classes', title: 'Classes' },
  { path: 'attendance', title: 'Attendance' },
  { path: 'analytics', title: 'Analytics' },
  { path: 'reports', title: 'Reports' },
  { path: 'settings', title: 'Settings' },
] as const;

/** Temporary home page: page title + Button preview (replaced by the dashboard in Phase 4+). */
function HomePage() {
  const classes = useClasses();

  return (
    <main className="space-y-6 p-8">
      <PageHeader title="Attendance Overview" />
      <div className="flex flex-wrap items-end gap-5 rounded-2xl bg-surface p-4 shadow-card">
        {classes.data ? (
          <>
            <ClassSectionFilter rooms={classes.data} />
            <StudentSearch />
            <DateRangeFilter />
            <StatusFilter />
          </>
        ) : classes.isError ? (
          <Button variant="outline" onClick={() => classes.refetch()}>
            Retry loading classes
          </Button>
        ) : (
          <span role="status" className="text-sm text-t2">
            Loading classes…
          </span>
        )}
      </div>

      {/* Temporary preview of the Button variants (removed when the app shell lands) */}
      <div role="group" aria-label="Button preview" className="flex flex-wrap items-center gap-3">
        <Button>Apply filters</Button>
        <Button variant="outline">Reset filters</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="destructive">Delete</Button>
        <Button disabled>Disabled</Button>
      </div>
    </main>
  );
}

/**
 * Root component: the route table. <Routes> renders the <Route> whose `path` matches the
 * current URL. Every route is nested inside the pathless <AppShell /> layout route, so the
 * header and sidebar stay mounted while only the page at its <Outlet /> changes.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        {/* Routes can be generated from data: `key` is required on list items, as in any .map() */}
        {PLACEHOLDER_ROUTES.map(({ path, title }) => (
          <Route key={path} path={path} element={<PlaceholderPage title={title} />} />
        ))}
        {/* "*" matches any path no other route did; React Router ranks it last */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
