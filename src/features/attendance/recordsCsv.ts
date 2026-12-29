import type { RecordRow } from '@/types/api';

function quote(value: string) {
  // Keep spreadsheet programs from interpreting student-provided text as formulas.
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function recordsCsv(rows: RecordRow[]) {
  return [
    ['Student Name', 'Roll Number', 'Class', 'Date', 'Status', 'Attendance'],
    ...rows.map(({ student, classLabel, date, status, attendancePct }) => [
      student.name,
      student.rollNo,
      classLabel,
      date,
      status,
      attendancePct.toFixed(1) + '%',
    ]),
  ]
    .map((row) => row.map(quote).join(','))
    .join('\r\n');
}
