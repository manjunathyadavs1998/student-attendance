import { useId } from 'react';
import { Funnel, RotateCcw } from 'lucide-react';
import { useAppDispatch } from '@/app/store';
import { Button } from '@/components/ui/button';
import type { ClassRoom } from '@/types/attendance';
import { apply, reset } from '../filters.slice';
import { ClassSectionFilter } from './ClassSectionFilter';
import { DateRangeFilter } from './DateRangeFilter';
import { StatusFilter } from './StatusFilter';
import { StudentSearch } from './StudentSearch';

export function FilterBar({ rooms }: { rooms: ClassRoom[] }) {
  const labelId = useId();
  const dispatch = useAppDispatch();

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap items-end gap-4 rounded-2xl bg-surface p-4 shadow-card"
    >
      <span id={labelId} className="sr-only">
        Attendance filters
      </span>
      <ClassSectionFilter rooms={rooms} />
      <StudentSearch />
      <DateRangeFilter />
      <StatusFilter />
      <div className="flex w-full flex-wrap gap-3 sm:ml-auto sm:w-auto">
        <Button type="button" className="flex-1" onClick={() => dispatch(apply())}>
          <Funnel aria-hidden="true" />
          Apply filters
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => dispatch(reset())}
        >
          <RotateCcw aria-hidden="true" />
          Reset filters
        </Button>
      </div>
    </div>
  );
}
