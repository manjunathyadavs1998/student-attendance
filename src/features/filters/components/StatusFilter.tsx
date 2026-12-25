import { useId } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ATTENDANCE_STATUSES } from '@/types/attendance';
import { selectDraftFilters, updateDraft } from '../filters.slice';

const labels = { present: 'Present', absent: 'Absent', late: 'Late' };

export function StatusFilter() {
  const id = useId();
  const dispatch = useAppDispatch();
  const { status } = useAppSelector(selectDraftFilters);

  function chooseStatus(value: string) {
    // "All statuses" removes the optional API filter.
    const next = ATTENDANCE_STATUSES.find((option) => option === value);
    dispatch(updateDraft({ status: next }));
  }

  return (
    <div className="w-full space-y-1 text-sm font-medium sm:w-40">
      <label htmlFor={id}>Attendance status</label>
      <Select value={status ?? 'all'} onValueChange={chooseStatus}>
        <SelectTrigger id={id} className="font-normal">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {ATTENDANCE_STATUSES.map((option) => (
            <SelectItem key={option} value={option}>
              {labels[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
