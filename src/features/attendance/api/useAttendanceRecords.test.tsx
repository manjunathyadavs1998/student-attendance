import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { getResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { attendanceRecordHandlers } from '@/mocks/handlers/attendance-records';
import type { RecordsQuery } from '@/types/api';
import { attendanceKeys } from './attendanceKeys';
import { useAttendanceRecords } from './useAttendanceRecords';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function setup(initialProps: RecordsQuery) {
  vi.stubEnv('VITE_API_URL', '/api');
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { client, ...renderHook(useAttendanceRecords, { initialProps, wrapper: Wrapper }) };
}

it('keeps the previous page visible while loading and caches each page separately', async () => {
  const request = vi.fn<typeof fetch>(async (url, init) => {
    const response = await getResponse(attendanceRecordHandlers, new Request(url, init));
    if (!response) throw new Error('No matching records handler');
    return response;
  });
  vi.stubGlobal('fetch', request);
  const first: RecordsQuery = {
    classId: '6-A',
    q: 'STU-1001',
    sort: 'date:desc',
    page: 1,
    pageSize: 2,
  };
  const { client, result, rerender } = setup(first);
  expect(result.current.isPending).toBe(true);
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  const page = result.current.data;
  expect(page?.items.map((row) => row.student.rollNo)).toEqual(['STU-1001', 'STU-1001']);
  expect(Object.fromEntries(new URL(String(request.mock.calls[0]?.[0])).searchParams)).toEqual({
    ...first,
    page: '1',
    pageSize: '2',
  });

  const second = { ...first, page: 2 };
  rerender(second);
  expect(result.current.isPlaceholderData).toBe(true);
  expect(result.current.data).toBe(page);
  expect(client.getQueryData(attendanceKeys.records(second))).toBeUndefined();
  await waitFor(() => expect(result.current.data?.page).toBe(2));
  expect(result.current.isPlaceholderData).toBe(false);
  expect(client.getQueryData(attendanceKeys.records(first))).toEqual(page);
  expect(client.getQueryData(attendanceKeys.records(second))).toEqual(result.current.data);

  rerender({ ...second, classId: '6-B' });
  await waitFor(() => expect(result.current.data?.total).toBe(0));
  expect(result.current.data?.items).toEqual([]);
});

it('cancels an obsolete request when the search changes', () => {
  const pending = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', pending);
  const { rerender } = setup({ q: 'Arjun' });
  const signal = pending.mock.calls[0]?.[1]?.signal;
  expect(signal?.aborted).toBe(false);
  rerender({ q: 'Kabir' });
  expect(signal?.aborted).toBe(true);
});

it('exposes request failures to the table', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ message: 'Unavailable' }, { status: 503 }));
  const { result } = setup({});
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toMatchObject({ status: 503, message: 'Unavailable' });
});
