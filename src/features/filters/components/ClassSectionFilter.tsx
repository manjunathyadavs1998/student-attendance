import { useId } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ClassRoom } from '@/types/attendance';
import { selectDraftFilters, updateDraft } from '../filters.slice';

export function ClassSectionFilter({ rooms }: { rooms: ClassRoom[] }) {
  const id = useId();
  const dispatch = useAppDispatch();
  const { classId, section } = useAppSelector(selectDraftFilters);
  const grade = rooms.find((room) => room.id === classId)?.grade;
  const grades = [...new Set(rooms.map((room) => room.grade))].sort((a, b) => a - b);
  const available = grade === undefined ? rooms : rooms.filter((room) => room.grade === grade);
  const sections = [...new Set(available.map((room) => room.section))].sort();

  // A class ID identifies a specific grade and section, not just a grade.
  function chooseGrade(value: string) {
    const options = rooms.filter((room) => room.grade === Number(value));
    const room = options.find((option) => option.section === section) ?? options[0];
    dispatch(updateDraft({ classId: room?.id, section: room?.section, studentId: undefined }));
  }

  function chooseSection(value: string) {
    const next = value === 'all' ? undefined : value;
    const room = available.find((option) => option.section === next);
    dispatch(
      updateDraft({
        classId: grade === undefined ? undefined : room?.id,
        section: next,
        studentId: undefined,
      }),
    );
  }

  return (
    <>
      <div className="w-full space-y-1 text-sm font-medium sm:w-40">
        <label htmlFor={id}>Class</label>
        <Select value={String(grade ?? 'all')} onValueChange={chooseGrade}>
          <SelectTrigger id={id} className="font-normal">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All classes</SelectItem>
            {grades.map((g) => (
              <SelectItem key={g} value={String(g)}>
                Class {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full space-y-1 text-sm font-medium sm:w-36">
        <label htmlFor={id + '-section'}>Section</label>
        <Select value={section ?? 'all'} onValueChange={chooseSection}>
          <SelectTrigger id={id + '-section'} className="font-normal">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {grade === undefined && <SelectItem value="all">All sections</SelectItem>}
            {sections.map((s) => (
              <SelectItem key={s} value={s}>
                Section {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
