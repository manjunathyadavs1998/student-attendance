import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { getResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { attendanceRecordHandlers } from '@/mocks/handlers/attendance-records';
import { studentKeys, useAtRiskStudents } from './useAtRiskStudents';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('loads and caches separate lists at each threshold', async () => {
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', (url: URL) => getResponse(attendanceRecordHandlers, new Request(url)));
  const client = new QueryClient();
  const { result, rerender } = renderHook((threshold: number) => useAtRiskStudents(threshold), {
    initialProps: 75,
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  const students = result.current.data;
  expect(students?.length).toBeGreaterThan(0);
  expect(students?.every((row) => row.pct < 75)).toBe(true);
  rerender(0);
  await waitFor(() => expect(result.current.data).toEqual([]));
  expect(client.getQueryData(studentKeys.atRisk(75))).toEqual(students);
});
