import { z } from 'zod';
import { studentSchema } from './studentSchema';
import roster from '../mocks/data/students.json';
import { generateAttendance } from '../mocks/generate-attendance';
import { ATTENDANCE_STATUSES, type AttendanceRecord, type Student } from '../types/attendance';

const markSchema = z.object({
  studentId: z.string(),
  date: z.iso.date(),
  status: z.enum(ATTENDANCE_STATUSES),
});

export interface School {
  students: Student[];
  records: AttendanceRecord[];
}

export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function seedSchool(): School {
  return {
    students: structuredClone(roster),
    records: generateAttendance(roster, { endDate: today() }),
  };
}

export class InputError extends Error {}

export function saveStudent(school: School, input: unknown, id?: string): Student {
  const parsed = studentSchema.safeParse(input);
  if (!parsed.success) throw new InputError(parsed.error.issues[0]?.message);
  const existing = school.students.find((student) => student.id === id);
  if (id !== undefined && !existing) throw new InputError('Student not found');
  const key = parsed.data.rollNo.toLowerCase();
  if (school.students.some((student) => student.id !== id && student.rollNo.toLowerCase() === key))
    throw new InputError('Roll number already in use');
  if (existing) return Object.assign(existing, parsed.data);
  const student = { id: crypto.randomUUID(), ...parsed.data };
  school.students.push(student);
  return student;
}

export function saveMark(school: School, input: unknown) {
  const parsed = markSchema.safeParse(input);
  if (!parsed.success) throw new InputError('Invalid attendance details');
  const { studentId, date, status } = parsed.data;
  if (date > today()) throw new InputError('Choose today or a past date');
  if (!school.students.some((student) => student.id === studentId))
    throw new InputError('Student not found');
  const id = studentId + '_' + date;
  const existing = school.records.find((row) => row.id === id);
  if (existing) {
    existing.status = status;
    return existing;
  }
  const record = { id, studentId, date, status };
  school.records.push(record);
  return record;
}

export function registerRows(school: School, params: URLSearchParams) {
  const date = params.get('date');
  const classId = params.get('classId');
  const marks = new Map(
    school.records.filter((row) => row.date === date).map((row) => [row.studentId, row.status]),
  );
  return school.students
    .filter((student) => student.classId === classId)
    .map((student) => ({ student, status: marks.get(student.id) ?? null }));
}
