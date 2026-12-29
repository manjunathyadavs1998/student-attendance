import { expect, it } from 'vitest';
import { recordsCsv } from './recordsCsv';

it('quotes fields, protects formula-like values and includes only supplied records', () => {
  const csv = recordsCsv([
    {
      id: '1',
      student: { id: 's1', name: 'Lee, "Sam"', rollNo: '=1+2' },
      classLabel: '6-A',
      date: '2026-01-01',
      status: 'late',
      attendancePct: 80,
    },
  ]);
  expect(csv.split('\r\n')).toHaveLength(2);
  expect(csv).toContain(`"Lee, ""Sam""","'=1+2","6-A","2026-01-01","late","80.0%"`);
});
