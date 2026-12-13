import { describe, expect, it } from 'vitest';
import type { ClassRoom, Student } from '@/types/attendance';
import classesJson from './classes.json';
import studentsJson from './students.json';

// JSON imports are typed from their content (`grade: number`, …); assigning them to our
// domain types checks the fixtures still match the contract.
const classes: ClassRoom[] = classesJson;
const students: Student[] = studentsJson;

describe('mock data seed', () => {
  it('has 12 classes with unique ids', () => {
    expect(classes).toHaveLength(12);
    expect(new Set(classes.map((c) => c.id)).size).toBe(12);
  });

  it('gives every student a unique id and roll number', () => {
    expect(new Set(students.map((s) => s.id)).size).toBe(students.length);
    expect(new Set(students.map((s) => s.rollNo)).size).toBe(students.length);
  });

  it('puts every student in an existing class', () => {
    const classIds = new Set(classes.map((c) => c.id));

    expect(students.every((s) => classIds.has(s.classId))).toBe(true);
  });

  it('has students in every class', () => {
    const used = new Set(students.map((s) => s.classId));

    expect(used.size).toBe(classes.length);
  });
});
