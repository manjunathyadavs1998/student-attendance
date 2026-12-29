import { expect, it } from 'vitest';
import { registerRows, saveMark, saveStudent, seedSchool, today } from './school';

it('adds, edits and validates roster entries without duplicating roll numbers', () => {
  const school = seedSchool();
  const input = { name: '  Tara Rao ', rollNo: 'NEW-1', classId: '6-A' };
  const student = saveStudent(school, input);
  expect(student.name).toBe('Tara Rao');
  expect(() => saveStudent(school, { ...input, rollNo: 'new-1' })).toThrow(
    'Roll number already in use',
  );
  expect(() => saveStudent(school, { ...input, classId: 'unknown' })).toThrow('Choose a class');
  expect(saveStudent(school, { ...input, name: 'Tara' }, student.id)).toMatchObject({
    id: student.id,
    name: 'Tara',
  });
});

it('starts new students unmarked and replaces a mark for the same student and date', () => {
  const school = seedSchool();
  const student = saveStudent(school, { name: 'Tara', rollNo: 'NEW-1', classId: '6-A' });
  const date = today();
  const row = () =>
    registerRows(school, new URLSearchParams({ date, classId: student.classId })).find(
      (row) => row.student.id === student.id,
    );
  expect(row()?.status).toBeNull();
  const mark = { date, studentId: student.id, status: 'present' };
  saveMark(school, mark);
  saveMark(school, { ...mark, status: 'late' });
  expect(row()?.status).toBe('late');
  expect(school.records.filter((record) => record.studentId === student.id)).toHaveLength(1);
  expect(() => saveMark(school, { ...mark, status: 'unknown' })).toThrow();
  expect(() => saveMark(school, { ...mark, date: '2999-12-01' })).toThrow();
});
