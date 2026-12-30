import { useAppSelector } from '@/app/store';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { useClasses } from '@/features/classes/api/useClasses';
import { FilterBar } from '@/features/filters/components/FilterBar';
import { selectAppliedFilters } from '@/features/filters/filters.slice';
import { KpiRow } from '@/features/attendance/components/KpiRow';
import { TrendChart } from '@/features/attendance/components/TrendChart';
import { ClassWiseChart } from '@/features/attendance/components/ClassWiseChart';
import { BreakdownDonut } from '@/features/attendance/components/BreakdownDonut';
export default function AnalyticsPage() {
  const rooms = useClasses();
  const filters = useAppSelector(selectAppliedFilters);
  return (
    <main className="space-y-4 p-2">
      <PageHeader title="Analytics" description="Compare attendance across dates and classes." />
      {rooms.data ? (
        <FilterBar rooms={rooms.data} />
      ) : rooms.isError ? (
        <Button onClick={() => rooms.refetch()}>Retry classes</Button>
      ) : (
        <p role="status">Loading classes…</p>
      )}
      <KpiRow filters={filters} />
      <TrendChart filters={filters} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ClassWiseChart filters={filters} />
        <BreakdownDonut filters={filters} />
      </div>
    </main>
  );
}
