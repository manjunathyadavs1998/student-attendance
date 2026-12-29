import { useReducer, useState, useTransition } from 'react';
import { useTablePrefs } from '../tablePrefs.store';
import { RecordsPagination } from './RecordsPagination';
import { ExportRecords } from './ExportRecords';
import type { RecordsQuery } from '@/types/api';
import { RecordFilters } from './RecordFilters';
import { Search } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { format, parseISO } from 'date-fns';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StudentAvatar } from '@/components/common/StudentAvatar';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPercent } from '@/lib/formatters';
import type { AttendanceFilters } from '@/types/api';
import { useAttendanceRecords } from '../api/useAttendanceRecords';

type Sort = NonNullable<RecordsQuery['sort']>;
const sortOptions: Record<Sort, string> = {
  'date:desc': 'Newest first',
  'date:asc': 'Oldest first',
  'student:asc': 'Name A–Z',
  'student:desc': 'Name Z–A',
  'class:asc': 'Class ↑',
  'class:desc': 'Class ↓',
  'status:asc': 'Status A–Z',
  'status:desc': 'Status Z–A',
  'attendance:asc': 'Lowest attendance',
  'attendance:desc': 'Highest attendance',
};

interface TableState {
  page: number;
  status?: RecordsQuery['status'];
}

function tableReducer(state: TableState, changes: Partial<TableState>): TableState {
  return { ...state, page: 1, ...changes };
}

export function RecordsTable({ filters }: { filters: AttendanceFilters }) {
  const [search, setSearch] = useState('');
  const q = useDebounce(search.trim());
  const [state, update] = useReducer(tableReducer, { page: 1 });
  const { sort, pageSize, save } = useTablePrefs();
  function changePreferences(changes: Parameters<typeof save>[0]) {
    save(changes);
    update({ page: 1 });
  }
  const [pending, startTransition] = useTransition();
  const query = useAttendanceRecords({ ...filters, ...state, sort, pageSize, q: q || undefined });
  const rows = query.data?.items;
  return (
    <section
      aria-label="Student attendance records"
      className="min-w-0 rounded-2xl bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-lg font-semibold">Student Attendance Records</h2>
        <label className="flex h-10 w-full items-center gap-2 rounded-md border border-line px-3 text-sm focus-within:ring-2 focus-within:ring-ring sm:w-52">
          <Search aria-hidden="true" className="size-4 shrink-0 text-t2" />
          <input
            type="search"
            aria-label="Search attendance records"
            placeholder="Search name or roll no."
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-t3"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              update({ page: 1 });
            }}
          />
        </label>
        <select
          aria-label="Sort records by"
          className="h-10 rounded-md border border-line bg-surface px-2 text-sm"
          value={sort}
          onChange={(event) => changePreferences({ sort: event.target.value as Sort })}
        >
          {Object.entries(sortOptions).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <RecordFilters
          applied={filters.status}
          status={state.status}
          onChange={(status) => update({ status })}
        />
        <ExportRecords
          rows={rows ?? []}
          disabled={query.isFetching || q !== search.trim() || pending}
          page={state.page}
        />
      </div>
      {query.isPending && <p role="status">Loading records…</p>}
      {query.isError && (
        <div role="alert">
          Could not load records.{' '}
          <Button variant="outline" onClick={() => query.refetch()}>
            Retry records
          </Button>
        </div>
      )}
      {query.isPlaceholderData && <p role="status">Updating records…</p>}
      {rows?.length === 0 && <p role="status">No matching records.</p>}
      {rows && rows.length > 0 && (
        <Table aria-label="Student attendance records" aria-busy={query.isFetching}>
          <TableHeader>
            <TableRow>
              {['Student Name', 'Class', 'Date', 'Status', 'Attendance'].map((label) => (
                <TableHead key={label} scope="col">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <StudentAvatar student={row.student} />
                    <div className="whitespace-nowrap font-medium">
                      {row.student.name}
                      <div className="text-xs font-normal text-t2">{row.student.rollNo}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{row.classLabel}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {format(parseISO(row.date), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>
                  <StatusBadge status={row.status} />
                </TableCell>
                <TableCell className="font-semibold tabular-nums">
                  {formatPercent(row.attendancePct)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {query.data && (
        <RecordsPagination
          page={query.data.page}
          pageSize={query.data.pageSize}
          total={query.data.total}
          busy={pending || query.isPlaceholderData || q !== search.trim()}
          onPage={(page) => startTransition(() => update({ page }))}
          onSize={(pageSize) => changePreferences({ pageSize })}
        />
      )}
    </section>
  );
}
