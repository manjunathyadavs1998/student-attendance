import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ATTENDANCE_STATUSES, type AttendanceStatus } from '@/types/attendance';

interface Props {
  status?: AttendanceStatus;
  applied?: AttendanceStatus;
  onChange: (status?: AttendanceStatus) => void;
}

export function RecordFilters({ status, applied, onChange }: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label="Filter records">
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          {status || applied ? <span className="capitalize">{status ?? applied}</span> : 'Filter'}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Filter records" className="w-60">
        <fieldset className="space-y-2 text-sm">
          <legend className="font-semibold">Record status</legend>
          {applied ? (
            <p>Dashboard filter is set to {applied}. Clear it to see other statuses.</p>
          ) : (
            <>
              {[undefined, ...ATTENDANCE_STATUSES].map((value) => (
                <label
                  className="flex cursor-pointer items-center gap-2 py-1 capitalize"
                  key={value ?? 'all'}
                >
                  <input
                    type="radio"
                    name="record-status"
                    checked={status === value}
                    onChange={() => onChange(value)}
                  />
                  {value ?? 'All statuses'}
                </label>
              ))}
            </>
          )}
        </fieldset>
      </PopoverContent>
    </Popover>
  );
}
