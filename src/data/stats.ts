import type { AttendanceSummary, BreakdownSlice, ClassWisePoint, TrendPoint } from '../types/api';
import { ATTENDANCE_STATUSES, type AttendanceRecord } from '../types/attendance';
import classes from '../mocks/data/classes.json';
import type { School } from './school';

const classrooms = new Map(classes.map((room) => [room.id, room]));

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

export function* matchingRecords({ records, students }: School, params: URLSearchParams) {
  const studentClasses = new Map(students.map((s) => [s.id, classrooms.get(s.classId)]));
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

function aggregate(school: School, params: URLSearchParams) {
  const totals = emptyCounts();
  const classIds = new Set<string>();
  const byDay = new Map<string, Counts>();
  const byGrade = new Map<number, Counts>();

  for (const { record, room } of matchingRecords(school, params)) {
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

export function summary(school: School, params: URLSearchParams): AttendanceSummary {
  const { totals, classes, days } = aggregate(school, params);
  return {
    ...totals,
    classes,
    spark: {
      total: days.map(([, day]) => day.total),
      present: days.map(([, day]) => day.present),
      absent: days.map(([, day]) => day.absent),
      late: days.map(([, day]) => day.late),
    },
  };
}

export function trend(school: School, params: URLSearchParams): TrendPoint[] {
  const { days } = aggregate(school, params);
  return days.map(([date, day]) => ({
    date,
    presentPct: pct(day.present, day.total),
    absentPct: pct(day.absent, day.total),
  }));
}

export function classWise(school: School, params: URLSearchParams): ClassWisePoint[] {
  const { byGrade } = aggregate(school, params);
  return [...byGrade]
    .sort(([a], [b]) => a - b)
    .map(([grade, counts]) => ({
      grade,
      avgPct: pct(counts.present, counts.total),
    }));
}

export function breakdown(school: School, params: URLSearchParams): BreakdownSlice[] {
  const { totals } = aggregate(school, params);
  return ATTENDANCE_STATUSES.map((status) => ({
    status,
    count: totals[status],
    pct: pct(totals[status], totals.total),
  }));
}
