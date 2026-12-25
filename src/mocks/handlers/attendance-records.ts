import { http, HttpResponse } from 'msw';
import type { AtRiskStudent, Paginated, RecordRow, RecordSortKey } from '@/types/api';
import type { AttendanceRecord } from '@/types/attendance';
import students from '../data/students.json';
import { attendanceWindow, matchingRecords } from './attendance-stats';

const roster = new Map(students.map((student) => [student.id, student]));
const collator = new Intl.Collator('en', { numeric: true });

// Overall attendance stays the same when the table is filtered or paginated.
function percentages(records: AttendanceRecord[]) {
  const counts = new Map<string, { present: number; total: number }>();
  for (const { studentId, status } of records) {
    const count = counts.get(studentId) ?? { present: 0, total: 0 };
    count.total++;
    if (status === 'present') count.present++;
    counts.set(studentId, count);
  }
  return (id: string) => {
    const count = counts.get(id);
    return count ? (count.present / count.total) * 100 : 0;
  };
}

const comparisons: Record<RecordSortKey, (a: RecordRow, b: RecordRow) => number> = {
  student: (a, b) => collator.compare(a.student.name, b.student.name),
  class: (a, b) => collator.compare(a.classLabel, b.classLabel),
  date: (a, b) => a.date.localeCompare(b.date),
  status: (a, b) => a.status.localeCompare(b.status),
  attendance: (a, b) => a.attendancePct - b.attendancePct,
};

function positiveInt(value: string | null, fallback: number) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
}

export const attendanceRecordHandlers = [
  http.get('/api/attendance/records', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const q = params.get('q')?.trim().toLowerCase();
    const records = attendanceWindow();
    const pct = percentages(records);
    const rows: RecordRow[] = [];
    for (const { record, room } of matchingRecords(records, params)) {
      const { id, name, rollNo } = roster.get(record.studentId)!;
      if (q && !name.toLowerCase().includes(q) && !rollNo.toLowerCase().includes(q)) continue;
      rows.push({
        id: record.id,
        student: { id, name, rollNo },
        classLabel: room.id,
        date: record.date,
        status: record.status,
        attendancePct: pct(id),
      });
    }

    const [key, direction] = (params.get('sort') ?? 'date:desc').split(':');
    const compare =
      key && Object.hasOwn(comparisons, key) ? comparisons[key as RecordSortKey] : comparisons.date;
    rows.sort((a, b) => (direction === 'asc' ? compare(a, b) : compare(b, a)));
    const page = positiveInt(params.get('page'), 1);
    const pageSize = positiveInt(params.get('pageSize'), 10);
    const start = (page - 1) * pageSize;
    return HttpResponse.json<Paginated<RecordRow>>({
      items: rows.slice(start, start + pageSize),
      total: rows.length,
      page,
      pageSize,
    });
  }),

  http.get('/api/students/at-risk', ({ request }) => {
    const value = Number(new URL(request.url).searchParams.get('threshold')?.trim() || 75);
    const threshold = value >= 0 && value <= 100 ? value : 75;
    const pct = percentages(attendanceWindow());
    const results = students
      .map((student) => ({ student, classLabel: student.classId, pct: pct(student.id) }))
      .filter((row) => row.pct < threshold)
      .sort((a, b) => a.pct - b.pct);
    return HttpResponse.json<AtRiskStudent[]>(results);
  }),
];
