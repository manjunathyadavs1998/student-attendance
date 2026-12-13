import { describe, expect, it } from 'vitest';
import type { Student } from '@/types/attendance';
import studentsJson from './data/students.json';
import { createRng, generateAttendance, getSchoolDays } from './generate-attendance';

const students: Student[] = studentsJson;

describe('createRng', () => {
  it('returns the same sequence for the same seed', () => {
    const a = createRng(7);
    const b = createRng(7);

    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('returns numbers in [0, 1)', () => {
    const random = createRng(1);

    for (let i = 0; i < 1000; i++) {
      const n = random();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });
});

describe('getSchoolDays', () => {
  // 2026-12-09 is a Wednesday, so the 30-day window starts on Tuesday 2026-11-10
  const days = getSchoolDays('2026-12-09', 30);

  it('covers the window oldest first, ending on the end date', () => {
    expect(days[0]).toBe('2026-11-10');
    expect(days.at(-1)).toBe('2026-12-09');
  });

  it('skips Saturdays and Sundays', () => {
    expect(days).toHaveLength(22);
    expect(days).not.toContain('2026-11-14'); // Saturday
    expect(days).not.toContain('2026-11-15'); // Sunday
  });
});

describe('generateAttendance', () => {
  const options = { endDate: '2026-12-09' };
  const records = generateAttendance(students, options);

  it('creates one record per student per school day with unique ids', () => {
    expect(records).toHaveLength(students.length * 22);
    expect(new Set(records.map((r) => r.id)).size).toBe(records.length);
  });

  it('is deterministic: same seed, same records', () => {
    expect(generateAttendance(students, options)).toEqual(records);
  });

  it('changes with a different seed', () => {
    expect(generateAttendance(students, { ...options, seed: 1 })).not.toEqual(records);
  });

  it('is mostly present, with some absent and late days', () => {
    const count = (status: string) => records.filter((r) => r.status === status).length;
    const presentShare = count('present') / records.length;

    expect(presentShare).toBeGreaterThan(0.8);
    expect(presentShare).toBeLessThan(0.97);
    expect(count('absent')).toBeGreaterThan(0);
    expect(count('late')).toBeGreaterThan(0);
  });

  it('includes at least one student below 75% present (for the at-risk list)', () => {
    const presentDays = new Map<string, number>();
    for (const r of records) {
      if (r.status === 'present')
        presentDays.set(r.studentId, (presentDays.get(r.studentId) ?? 0) + 1);
    }
    const lowest = Math.min(...students.map((s) => (presentDays.get(s.id) ?? 0) / 22));

    expect(lowest).toBeLessThan(0.75);
  });
});
