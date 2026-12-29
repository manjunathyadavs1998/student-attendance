import { Route, Routes } from 'react-router';
import { useAppSelector } from '@/app/store';
import { PageHeader } from '@/components/common/PageHeader';
import { AtRiskCard } from '@/features/students/components/AtRiskCard';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { BreakdownDonut } from '@/features/attendance/components/BreakdownDonut';
import { ClassWiseChart } from '@/features/attendance/components/ClassWiseChart';
import { KpiRow } from '@/features/attendance/components/KpiRow';
import { RecordsTable } from '@/features/attendance/components/RecordsTable';
import { TrendChart } from '@/features/attendance/components/TrendChart';
import { useClasses } from '@/features/classes/api/useClasses';
import { FilterBar } from '@/features/filters/components/FilterBar';
import { selectAppliedFilters } from '@/features/filters/filters.slice';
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

function HomePage() {
  const classes = useClasses();
  const filters = useAppSelector(selectAppliedFilters);

  return (
    <main className="space-y-4 px-2 py-1">
      <PageHeader title="Attendance Overview" />
      {classes.data ? (
        <FilterBar rooms={classes.data} />
      ) : classes.isError ? (
        <Button variant="outline" onClick={() => classes.refetch()}>
          Retry loading classes
        </Button>
      ) : (
        <p role="status" className="text-sm text-t2">
          Loading classes…
        </p>
      )}
      <KpiRow filters={filters} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.05fr)_minmax(0,1fr)]">
        <TrendChart filters={filters} />
        <ClassWiseChart filters={filters} />
        <BreakdownDonut filters={filters} />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
        <RecordsTable key={JSON.stringify(filters)} filters={filters} />
        <AtRiskCard />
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
