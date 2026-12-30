import { useOptimistic, useState, useTransition } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { PageHeader } from '@/components/common/PageHeader';
import { StudentAvatar } from '@/components/common/StudentAvatar';
import { Button } from '@/components/ui/button';
import { useClasses } from '@/features/classes/api/useClasses';
import { apiFetch } from '@/lib/api-client';
import { ATTENDANCE_STATUSES, type AttendanceStatus, type Student } from '@/types/attendance';

interface Row {
  student: Student;
  status: AttendanceStatus | null;
}

function RegisterRow({ student, status, date }: Row & { date: string }) {
  const client = useQueryClient();
  const [pending, start] = useTransition();
  const [mark, setMark] = useOptimistic(status);
  const mutation = useMutation({
    mutationFn: (next: AttendanceStatus) =>
      apiFetch('/attendance/marks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: student.id, date, status: next }),
      }),
    onSuccess: () => client.invalidateQueries(),
  });
  function choose(next: AttendanceStatus) {
    start(async () => {
      setMark(next);
      try {
        await mutation.mutateAsync(next);
      } catch {
        /* The mutation reports errors below. React rolls back the optimistic mark. */
      }
    });
  }
  const colors = {
    present: 'bg-present/10 text-present-strong',
    absent: 'bg-absent/10 text-absent-strong',
    late: 'bg-late/10 text-late-strong',
  };
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <StudentAvatar student={student} />
      <div className="mr-auto font-medium">
        {student.name}
        <div className="text-sm font-normal text-t2">
          {student.rollNo} · {pending ? 'Saving…' : (mark ?? 'Unmarked')}
        </div>
      </div>
      <div role="group" aria-label={student.name + ' attendance'} className="flex flex-wrap gap-1">
        {ATTENDANCE_STATUSES.map((value) => (
          <Button
            key={value}
            size="sm"
            variant="outline"
            disabled={pending}
            aria-pressed={value === mark}
            className={'capitalize ' + (mark === value ? colors[value] : '')}
            onClick={() => choose(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      {mutation.isError && (
        <p role="alert" className="w-full text-sm text-absent-strong">
          Could not save {student.name}’s attendance. Select a status to retry.
        </p>
      )}
    </li>
  );
}

export default function AttendancePage() {
  const rooms = useClasses();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [date, setDate] = useState(today);
  const [room, setRoom] = useState('');
  const classId = room || rooms.data?.[0]?.id;
  const params = { classId, date };
  const list = useQuery({
    queryKey: ['attendance', 'register', params],
    queryFn: ({ signal }) => apiFetch<Row[]>('/attendance/register', { params, signal }),
    enabled: !!classId && !!date && date <= today,
  });
  return (
    <main className="space-y-4 p-2">
      <PageHeader title="Attendance" description="Each mark saves automatically." />
      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <div className="mb-3 flex flex-wrap gap-4 text-sm">
          <label>
            Class{' '}
            <select
              className="rounded-md border border-line bg-surface p-2"
              value={classId ?? ''}
              onChange={(event) => setRoom(event.target.value)}
            >
              {rooms.data?.map((room) => (
                <option key={room.id}>{room.id}</option>
              ))}
            </select>
          </label>
          <label>
            Date{' '}
            <input
              className="rounded-md border border-line bg-surface p-2"
              type="date"
              required
              max={today}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
        </div>
        {rooms.isError ? (
          <Button onClick={() => rooms.refetch()}>Retry classes</Button>
        ) : !date || date > today ? (
          <p role="alert">Choose today or a past date.</p>
        ) : list.isPending ? (
          <p role="status">Loading register…</p>
        ) : list.isError ? (
          <Button onClick={() => list.refetch()}>Retry register</Button>
        ) : list.data.length === 0 ? (
          <p>No students in this class.</p>
        ) : (
          <ul className="divide-y divide-line">
            {list.data.map((row) => (
              <RegisterRow key={date + row.student.id} {...row} date={date} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
