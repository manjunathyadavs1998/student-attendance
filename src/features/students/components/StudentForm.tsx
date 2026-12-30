import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Controller, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { studentSchema } from '@/data/studentSchema';
import { apiFetch } from '@/lib/api-client';
import type { ClassRoom, Student } from '@/types/attendance';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving…' : 'Save student'}
    </Button>
  );
}

interface Props {
  student: Student | null;
  rooms: ClassRoom[];
  onClose: () => void;
}

export function StudentForm({ student, rooms, onClose }: Props) {
  const client = useQueryClient();
  const { control, getValues } = useForm<Omit<Student, 'id'>>({
    defaultValues: student ?? { name: '', rollNo: '', classId: '' },
  });
  const mutation = useMutation({
    mutationFn: (data: Omit<Student, 'id'>) =>
      apiFetch<Student>(student ? '/students/' + encodeURIComponent(student.id) : '/students', {
        method: student ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
    onSuccess: () => client.invalidateQueries(),
  });
  const [error, action, pending] = useActionState(async (): Promise<string> => {
    const parsed = studentSchema.safeParse(getValues());
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Check the fields';
    try {
      await mutation.mutateAsync(parsed.data);
      onClose();
      return '';
    } catch (error) {
      return error instanceof Error ? error.message : 'Could not save student';
    }
  }, '');
  const fieldClass = 'mt-1 w-full rounded-md border border-line bg-surface p-2 font-normal';
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90dvh] w-[95vw] overflow-auto rounded-xl border-line"
      >
        <DialogTitle>{student ? 'Edit student' : 'Add student'}</DialogTitle>
        <form action={action} onReset={(event) => event.preventDefault()} className="space-y-4">
          <fieldset disabled={pending} className="space-y-4 text-sm font-medium">
            {(['name', 'rollNo'] as const).map((name) => (
              <Controller
                key={name}
                control={control}
                name={name}
                render={({ field }) => (
                  <label className="block">
                    {name === 'name' ? 'Student name' : 'Roll number'}
                    <input
                      className={fieldClass}
                      required
                      maxLength={name === 'name' ? 100 : 32}
                      {...field}
                    />
                  </label>
                )}
              />
            ))}
            <Controller
              control={control}
              name="classId"
              render={({ field }) => (
                <label className="block">
                  Class
                  <select required className={fieldClass} {...field}>
                    <option value="">Choose a class</option>
                    {rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.id}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            />
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-absent-strong">
              {error}
            </p>
          )}
          <Submit />
        </form>
      </DialogContent>
    </Dialog>
  );
}
