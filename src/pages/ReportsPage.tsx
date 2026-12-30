import { useAppSelector } from '@/app/store';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { useClasses } from '@/features/classes/api/useClasses';
import { FilterBar } from '@/features/filters/components/FilterBar';
import { selectAppliedFilters } from '@/features/filters/filters.slice';
import { RecordsTable } from '@/features/attendance/components/RecordsTable';
export default function ReportsPage() {
  const rooms = useClasses();
  const filters = useAppSelector(selectAppliedFilters);
  return (
    <main className="space-y-4 p-2">
      <PageHeader title="Reports" description="Export the current page of matching records." />
      {rooms.data ? (
        <FilterBar rooms={rooms.data} />
      ) : rooms.isError ? (
        <Button onClick={() => rooms.refetch()}>Retry classes</Button>
      ) : (
        <p role="status">Loading classes…</p>
      )}
      <RecordsTable key={JSON.stringify(filters)} filters={filters} />
    </main>
  );
}
