import { getResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import classes from '../data/classes.json';
import students from '../data/students.json';
import { classStudentHandlers } from './classes-students';

async function getJson(path: string) {
  const request = new Request(new URL(path, window.location.origin));
  const response = await getResponse(classStudentHandlers, request);
  expect(response?.status).toBe(200);
  return response?.json();
}

describe('GET /api/classes', () => {
  it('returns every classroom', async () => {
    expect(await getJson('/api/classes')).toEqual(classes);
  });
});

describe('GET /api/students', () => {
  it('returns all students without filters', async () => {
    expect(await getJson('/api/students')).toEqual(students);
  });

  it('filters by section across grades', async () => {
    const ids = classes.filter((room) => room.section === 'B').map((room) => room.id);
    expect(await getJson('/api/students?section=B')).toEqual(
      students.filter((student) => ids.includes(student.classId)),
    );
  });

  it('combines class with a trimmed, case-insensitive partial name', async () => {
    expect(await getJson('/api/students?classId=6-A&q=+arJ+')).toEqual([
      expect.objectContaining({ name: 'Arjun Patel' }),
    ]);
  });

  it('searches by roll number', async () => {
    expect(await getJson('/api/students?q=stu-1002')).toEqual([
      expect.objectContaining({ name: 'Kabir Verma' }),
    ]);
  });

  it('returns an empty list when class and section conflict', async () => {
    expect(await getJson('/api/students?classId=6-A&section=B')).toEqual([]);
  });
});
