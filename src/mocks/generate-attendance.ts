import type { AttendanceRecord, AttendanceStatus, IsoDate, Student } from '@/types/attendance';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * mulberry32: a tiny seeded random number generator. Unlike Math.random() it returns the
 * same sequence for the same seed, so the mock data (and the tests) never change between runs.
 * Each call returns a number in [0, 1).
 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Weekdays in the `days`-day window that ends on `endDate` (inclusive), oldest first. */
export function getSchoolDays(endDate: IsoDate, days: number): IsoDate[] {
  // "T00:00:00Z" pins the date to UTC, so the result doesn't depend on the machine's timezone
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  const schoolDays: IsoDate[] = [];

  for (let offset = days - 1; offset >= 0; offset--) {
    const day = new Date(end - offset * DAY_MS);
    const weekday = day.getUTCDay(); // 0 = Sunday, 6 = Saturday
    if (weekday !== 0 && weekday !== 6) schoolDays.push(day.toISOString().slice(0, 10));
  }

  return schoolDays;
}

interface GenerateOptions {
  /** Last day of the window, usually "today" */
  endDate: IsoDate;
  /** Length of the window in calendar days (weekends are skipped). Default 30. */
  days?: number;
  /** Same seed = same records. Default 42. */
  seed?: number;
}

/**
 * One record per student per school day. Each student gets their own attendance rate: most
 * are 90-98%, about one in ten is 60-75% so the "Students requiring attention" list has
 * someone in it. A missed day is "late" 30% of the time, otherwise "absent".
 */
export function generateAttendance(
  students: Student[],
  { endDate, days = 30, seed = 42 }: GenerateOptions,
): AttendanceRecord[] {
  const random = createRng(seed);
  const schoolDays = getSchoolDays(endDate, days);
  const records: AttendanceRecord[] = [];

  for (const student of students) {
    const rate = random() < 0.1 ? 0.6 + random() * 0.15 : 0.9 + random() * 0.08;

    for (const date of schoolDays) {
      let status: AttendanceStatus = 'present';
      if (random() >= rate) status = random() < 0.3 ? 'late' : 'absent';

      records.push({ id: `${student.id}_${date}`, studentId: student.id, date, status });
    }
  }

  return records;
}
