import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { StudentAvatar } from '@/components/common/StudentAvatar';
import { Button } from '@/components/ui/button';
import { studentKeys } from '@/features/students/api/useAtRiskStudents';
import { useDebounce } from '@/hooks/useDebounce';
import { apiFetch } from '@/lib/api-client';
import type { Student } from '@/types/attendance';

export default function StudentsPage() {
  const [search, setSearch] = useState('');
  const q = useDebounce(search.trim());
  const params = { q };
  const students = useQuery({
    queryKey: [...studentKeys.all, 'list', params],
    queryFn: ({ signal }) => apiFetch<Student[]>('/students', { params, signal }),
  });
  return (
    <main className="space-y-4 p-2">
      <PageHeader title="Students" description="School roster" />
      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <input
          type="search"
          aria-label="Search students"
          placeholder="Search by name or roll number"
          className="mb-3 w-full max-w-sm rounded-md border border-line bg-surface p-2 text-sm"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {students.isPending && <p role="status">Loading students…</p>}
        {students.isError && (
          <Button onClick={() => students.refetch()}>Retry loading students</Button>
        )}
        {students.data?.length === 0 && <p role="status">No students found.</p>}
        <ul className="divide-y divide-line">
          {students.data?.map((student) => (
            <li key={student.id} className="flex flex-wrap items-center gap-3 py-3">
              <StudentAvatar student={student} />
              <div className="mr-auto min-w-0 break-words font-medium">
                {student.name}
                <p className="text-sm font-normal text-t2">
                  {student.rollNo} · Class {student.classId}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
