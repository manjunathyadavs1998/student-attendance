import { useDeferredValue, useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { apiFetch } from '@/lib/api-client';
import type { StudentsQuery } from '@/types/api';
import type { Student } from '@/types/attendance';
import { selectDraftFilters, updateDraft } from '../filters.slice';

const studentKeys = {
  list: (params: StudentsQuery) => ['students', 'list', params] as const,
};

export function StudentSearch() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const query = useDeferredValue(search.trim().toLowerCase());
  const dispatch = useAppDispatch();
  const { classId, section, studentId } = useAppSelector(selectDraftFilters);
  const params = { classId, section };
  const students = useQuery({
    queryKey: studentKeys.list(params),
    queryFn: ({ signal }) => apiFetch<Student[]>('/students', { params, signal }),
    enabled: open || !!studentId,
  });
  const selected = students.data?.find((student) => student.id === studentId);
  const matches = students.data?.filter(
    (student) =>
      student.name.toLowerCase().includes(query) || student.rollNo.toLowerCase().includes(query),
  );

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setSearch('');
  }

  function choose(value?: string) {
    dispatch(updateDraft({ studentId: value }));
    changeOpen(false);
  }

  return (
    <div className="w-full space-y-1 text-sm font-medium sm:w-64">
      <label htmlFor={id}>Student name / Roll number</label>
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? id + '-panel' : undefined}
            className="w-full justify-start gap-2 font-normal"
          >
            <Search className="size-4 text-t3" />
            <span className="truncate">{selected?.name ?? studentId ?? 'All students'}</span>
            <ChevronDown className="ml-auto size-4 text-t3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          id={id + '-panel'}
          align="start"
          aria-label="Choose student"
          className="w-[var(--radix-popover-trigger-width)] p-0"
        >
          <Command shouldFilter={false} label="Search students">
            <CommandInput
              placeholder="Name or roll number"
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              {!query && (
                <CommandItem value="all" onSelect={() => choose()}>
                  All students
                </CommandItem>
              )}
              {students.isPending ? (
                <p role="status" className="p-3 text-sm">
                  Loading students…
                </p>
              ) : students.isError ? (
                <CommandItem value="retry" onSelect={() => students.refetch()}>
                  Retry loading students
                </CommandItem>
              ) : (
                <>
                  <CommandEmpty>No students found.</CommandEmpty>
                  {matches?.map((student) => (
                    <CommandItem
                      key={student.id}
                      value={student.id}
                      onSelect={() => choose(student.id)}
                    >
                      {student.name}
                      <span className="ml-auto text-xs text-t3">{student.rollNo}</span>
                      {student.id === studentId && <Check className="size-4" />}
                    </CommandItem>
                  ))}
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
