import { useAppSelector } from '@/app/store';
import { PageHeader } from '@/components/common/PageHeader';
import { AtRiskCard } from '@/features/students/components/AtRiskCard';
import { Button } from '@/components/ui/button';
import { BreakdownDonut } from '@/features/attendance/components/BreakdownDonut';
import { ClassWiseChart } from '@/features/attendance/components/ClassWiseChart';
import { KpiRow } from '@/features/attendance/components/KpiRow';
import { RecordsTable } from '@/features/attendance/components/RecordsTable';
import { TrendChart } from '@/features/attendance/components/TrendChart';
import { useClasses } from '@/features/classes/api/useClasses';
import { FilterBar } from '@/features/filters/components/FilterBar';
import { selectAppliedFilters } from '@/features/filters/filters.slice';

export default function HomePage() {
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
