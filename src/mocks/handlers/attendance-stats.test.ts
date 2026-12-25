import { getResponse } from 'msw';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AttendanceSummary, BreakdownSlice, TrendPoint } from '@/types/api';
import { attendanceStatsHandlers } from './attendance-stats';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 14));
});
afterEach(() => {
  vi.useRealTimers();
});

async function get<T>(path: string): Promise<T> {
  const request = new Request(new URL('/api/attendance/' + path, window.location.origin));
  const response = await getResponse(attendanceStatsHandlers, request);
  if (!response?.ok) throw new Error(path);
  return response.json();
}

const range = '?from=2026-12-11&to=2026-12-14';

it('aligns daily sparklines with the trend across a weekend, including both bounds', async () => {
  const summary = await get<AttendanceSummary>('summary' + range);
  const trend = await get<TrendPoint[]>('trend' + range);
  expect(summary.total).toBe(240);
  expect(summary.classes).toBe(12);
  expect(summary.spark.total).toEqual([120, 120]);
  expect(trend.map((day) => day.date)).toEqual(['2026-12-11', '2026-12-14']);
  trend.forEach((day, i) => {
    expect(day.presentPct).toBeCloseTo((summary.spark.present[i]! / 120) * 100);
    expect(day.absentPct).toBeCloseTo((summary.spark.absent[i]! / 120) * 100);
  });
});

it('combines student, class and section filters', async () => {
  const url = 'summary' + range + '&studentId=s001&classId=6-A';
  expect(await get(url + '&section=A')).toMatchObject({ total: 2, classes: 1 });
  expect(await get(url + '&section=B')).toMatchObject({ total: 0, classes: 0 });
  expect(await get('summary' + range + '&classId=6-B')).toMatchObject({ total: 20 });
});

it('groups both sections of grade 6 into one bar', async () => {
  const a = await get<AttendanceSummary>('summary' + range + '&classId=6-A');
  const b = await get<AttendanceSummary>('summary' + range + '&classId=6-B');
  const bars = await get<unknown[]>('class-wise' + range);
  expect(bars).toHaveLength(7);
  expect(bars[0]).toEqual({ grade: 6, avgPct: ((a.present + b.present) / 40) * 100 });
});

it('uses the same counts for the breakdown and status-filtered summaries', async () => {
  const slices = await get<BreakdownSlice[]>('breakdown' + range);
  expect(slices.map((slice) => slice.status)).toEqual(['present', 'absent', 'late']);
  for (const { status, count, pct } of slices) {
    const summary = await get<AttendanceSummary>('summary' + range + '&status=' + status);
    expect(summary.total).toBe(count);
    expect(summary[status]).toBe(count);
    expect(pct).toBeCloseTo((count / 240) * 100);
  }
});

it('returns zero percentages and no trend for an unknown student', async () => {
  const slices = await get<BreakdownSlice[]>('breakdown?studentId=unknown');
  expect(slices.map((slice) => slice.pct)).toEqual([0, 0, 0]);
  expect(await get('trend?studentId=unknown')).toEqual([]);
});
