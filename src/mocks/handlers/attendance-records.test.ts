import { getResponse } from 'msw';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AtRiskStudent, Paginated, RecordRow } from '@/types/api';
import { attendanceRecordHandlers } from './attendance-records';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 14));
});
afterEach(() => {
  vi.useRealTimers();
});

async function get<T>(path: string): Promise<T> {
  const request = new Request(new URL('/api/' + path, window.location.origin));
  const response = await getResponse(attendanceRecordHandlers, request);
  if (!response?.ok) throw new Error(path);
  return response.json();
}

const records = (query: string) => get<Paginated<RecordRow>>('attendance/records?' + query);

it('filters before sorting and paging, preserving the full matching count', async () => {
  const query = 'classId=6-A&from=2026-12-14&sort=student:asc&pageSize=2';
  const page = await records(query + '&page=2');
  expect(page).toMatchObject({ total: 10, page: 2, pageSize: 2 });
  expect(page.items.map((row) => row.student.name)).toEqual(['Kabir Verma', 'Manav Reddy']);
  expect((await records(query + '&page=6')).items).toEqual([]);
});

it('searches by roll number or name and keeps the overall rate under status filters', async () => {
  const all = await records('q=stu-1001&pageSize=30');
  const present = all.items.filter((row) => row.status === 'present');
  const filtered = await records('q=+ARJUN+&section=A&studentId=s001&status=present');
  expect(filtered.total).toBe(present.length);
  expect(filtered.items[0]).toEqual(present[0]);
  expect(filtered.items[0]?.attendancePct).toBeCloseTo((present.length / all.total) * 100);
});

it('sorts classes numerically and defaults invalid page values', async () => {
  const page = await records('sort=class:desc&page=0&pageSize=-1');
  expect(page).toMatchObject({ page: 1, pageSize: 10 });
  expect(page.items[0]?.classLabel).toBe('12-A');
});

it('lists the lowest rates first, strictly below the threshold (default 75)', async () => {
  const risk = await get<AtRiskStudent[]>('students/at-risk');
  const page = await records('from=2026-12-14&sort=attendance:asc&pageSize=120');
  const rates = page.items.map((row) => row.attendancePct);
  expect(risk.length).toBeGreaterThan(0);
  expect(risk.map((row) => row.pct)).toEqual(rates.filter((pct) => pct < 75));
  expect(await get('students/at-risk?threshold=' + rates[0])).toEqual([]);
});
