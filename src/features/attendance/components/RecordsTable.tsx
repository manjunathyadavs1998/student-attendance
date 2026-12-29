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

export function RecordsTable({ filters }: { filters: AttendanceFilters }) {
  const query = useAttendanceRecords(filters);
  const rows = query.data?.items;
  return (
    <section
      aria-label="Student attendance records"
      className="min-w-0 rounded-2xl bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-lg font-semibold">Student Attendance Records</h2>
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
    </section>
  );
}
