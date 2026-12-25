import { http, HttpResponse } from 'msw';
import type { AttendanceSummary, BreakdownSlice, ClassWisePoint, TrendPoint } from '@/types/api';
import { ATTENDANCE_STATUSES, type AttendanceRecord } from '@/types/attendance';
import classes from '../data/classes.json';
import students from '../data/students.json';
import { generateAttendance } from '../generate-attendance';

const classrooms = new Map(classes.map((room) => [room.id, room]));
const studentClasses = new Map(students.map((s) => [s.id, classrooms.get(s.classId)]));

function emptyCounts() {
  return { total: 0, present: 0, absent: 0, late: 0 };
}

type Counts = ReturnType<typeof emptyCounts>;

function increment(counts: Counts, status: AttendanceRecord['status']) {
  counts.total++;
  counts[status]++;
}

function pct(count: number, total: number) {
  return total ? (count / total) * 100 : 0;
}

export function attendanceWindow() {
  // Use the local calendar date even when UTC is still on the previous day.
  const now = new Date();
  const endDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  // Generate the entire roster first so filtering never changes the seeded statuses.
  return generateAttendance(students, { endDate });
}

export function* matchingRecords(records: AttendanceRecord[], params: URLSearchParams) {
  const { classId, section, studentId, from, to, status } = Object.fromEntries(params);
  for (const record of records) {
    const room = studentClasses.get(record.studentId);
    if (!room || (classId && room.id !== classId) || (section && room.section !== section))
      continue;
    if (studentId && record.studentId !== studentId) continue;
    if ((from && record.date < from) || (to && record.date > to)) continue;
    if (status && record.status !== status) continue;
    yield { record, room };
  }
}

function aggregate(request: Request) {
  const totals = emptyCounts();
  const classIds = new Set<string>();
  const byDay = new Map<string, Counts>();
  const byGrade = new Map<number, Counts>();
  const params = new URL(request.url).searchParams;
  for (const { record, room } of matchingRecords(attendanceWindow(), params)) {
    classIds.add(room.id);
    const day = byDay.get(record.date) ?? emptyCounts();
    const grade = byGrade.get(room.grade) ?? emptyCounts();
    increment(totals, record.status);
    increment(day, record.status);
    increment(grade, record.status);
    byDay.set(record.date, day);
    byGrade.set(room.grade, grade);
  }

  const days = [...byDay].sort(([a], [b]) => a.localeCompare(b));
  return { totals, classes: classIds.size, days, byGrade };
}

export const attendanceStatsHandlers = [
  http.get('/api/attendance/summary', ({ request }) => {
    const { totals, classes, days } = aggregate(request);
    return HttpResponse.json<AttendanceSummary>({
      ...totals,
      classes,
      spark: {
        total: days.map(([, day]) => day.total),
        present: days.map(([, day]) => day.present),
        absent: days.map(([, day]) => day.absent),
        late: days.map(([, day]) => day.late),
      },
    });
  }),
  http.get('/api/attendance/trend', ({ request }) => {
    const { days } = aggregate(request);
    return HttpResponse.json<TrendPoint[]>(
      days.map(([date, day]) => ({
        date,
        presentPct: pct(day.present, day.total),
        absentPct: pct(day.absent, day.total),
      })),
    );
  }),
  http.get('/api/attendance/class-wise', ({ request }) => {
    const { byGrade } = aggregate(request);
    return HttpResponse.json<ClassWisePoint[]>(
      [...byGrade]
        .sort(([a], [b]) => a - b)
        .map(([grade, counts]) => ({
          grade,
          avgPct: pct(counts.present, counts.total),
        })),
    );
  }),
  http.get('/api/attendance/breakdown', ({ request }) => {
    const { totals } = aggregate(request);
    return HttpResponse.json<BreakdownSlice[]>(
      ATTENDANCE_STATUSES.map((status) => ({
        status,
        count: totals[status],
        pct: pct(totals[status], totals.total),
      })),
    );
  }),
];
