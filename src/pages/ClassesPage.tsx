import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { StudentAvatar } from '@/components/common/StudentAvatar';
import { Button } from '@/components/ui/button';
import { useClasses } from '@/features/classes/api/useClasses';
import { studentKeys } from '@/features/students/api/useAtRiskStudents';
import { apiFetch } from '@/lib/api-client';
import type { Student } from '@/types/attendance';

export default function ClassesPage() {
  const rooms = useClasses();
  const [selected, setSelected] = useState('');
  const students = useQuery({
    queryKey: [...studentKeys.all, 'list', {}],
    queryFn: ({ signal }) => apiFetch<Student[]>('/students', { signal }),
  });
  const current = selected || rooms.data?.[0]?.id;
  const roster = students.data?.filter((student) => student.classId === current);
  return (
    <main className="space-y-4 p-2">
      <PageHeader title="Classes" description="Choose a section to view its roster." />
      {rooms.isError || students.isError ? (
        <Button
          onClick={() => {
            rooms.refetch();
            students.refetch();
          }}
        >
          Retry loading classes
        </Button>
      ) : rooms.isPending || students.isPending ? (
        <p role="status">Loading classes…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {rooms.data.map((room) => (
              <button
                key={room.id}
                onClick={() => setSelected(room.id)}
                aria-pressed={current === room.id}
                className="rounded-xl bg-surface p-4 text-left shadow-card hover:bg-surface-2 aria-pressed:ring-2 aria-pressed:ring-brand"
              >
                <span className="block text-lg font-semibold">Class {room.id}</span>
                <span className="text-sm text-t2">
                  {students.data.filter((student) => student.classId === room.id).length} students
                </span>
              </button>
            ))}
          </div>
          <section className="rounded-2xl bg-surface p-5 shadow-card">
            <h2 className="mb-4 text-lg font-semibold">Class {current}</h2>
            {roster?.length === 0 && <p>No students enrolled.</p>}
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {roster?.map((student) => (
                <li key={student.id} className="flex items-center gap-3">
                  <StudentAvatar student={student} />
                  <div className="min-w-0 break-words font-medium">
                    {student.name}
                    <p className="text-sm font-normal text-t2">{student.rollNo}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
