import { useId, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { selectDraftFilters, updateDraft } from '../filters.slice';

export function DateRangeFilter() {
  const id = useId();
  const dispatch = useAppDispatch();
  const { from, to } = useAppSelector(selectDraftFilters);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<Date>();
  const range = from && to ? { from: parseISO(from), to: parseISO(to) } : undefined;

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setStart(undefined);
  }

  function save(first?: Date, last?: Date) {
    // Keep local calendar dates as ISO strings without converting them to UTC.
    dispatch(
      updateDraft({
        from: first && format(first, 'yyyy-MM-dd'),
        to: last && format(last, 'yyyy-MM-dd'),
      }),
    );
    changeOpen(false);
  }

  return (
    <div className="w-full space-y-1 text-sm font-medium sm:w-64">
      <label htmlFor={id}>Date range</label>
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <Button id={id} variant="outline" className="w-full justify-start px-3 font-normal">
            <CalendarDays className="text-t2" />
            {range
              ? `${format(range.from, 'MMM dd, yyyy')} – ${format(range.to, 'MMM dd, yyyy')}`
              : 'All dates'}
            <ChevronDown className="ml-auto text-t2" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" aria-label="Choose date range" className="w-auto p-0">
          <Calendar
            mode="range"
            autoFocus
            defaultMonth={range?.from}
            selected={start ? { from: start } : range}
            onSelect={(next, day) => {
              if (!start) setStart(day);
              else if (next?.from && next.to) save(next.from, next.to);
            }}
          />
          <div className="flex items-center justify-between gap-2 border-t border-line p-2">
            <span role="status" className="text-sm text-t2">
              {start ? 'Choose end date' : 'Choose start date'}
            </span>
            <Button size="sm" variant="ghost" onClick={() => save()}>
              Clear dates
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
