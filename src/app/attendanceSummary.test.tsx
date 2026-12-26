import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { getResponse } from 'msw';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { attendanceKeys } from '@/features/attendance/api/attendanceKeys';
import { useAttendanceSummary } from '@/features/attendance/api/useAttendanceSummary';
import { apply, reset, selectAppliedFilters, updateDraft } from '@/features/filters/filters.slice';
import { ApiError } from '@/lib/api-client';
import { attendanceStatsHandlers } from '@/mocks/handlers/attendance-stats';
import { store, useAppSelector } from './store';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  store.dispatch(reset());
});

function renderSummary() {
  vi.stubEnv('VITE_API_URL', '/api');
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </Provider>
    );
  }

  const { result } = renderHook(() => useAttendanceSummary(useAppSelector(selectAppliedFilters)), {
    wrapper: Wrapper,
  });
  return { client, result };
}

it('keeps draft edits local and caches each applied summary separately', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 14));
  const fetchSummary = vi.fn<typeof fetch>(async (url, init) => {
    const response = await getResponse(attendanceStatsHandlers, new Request(url, init));
    if (!response) throw new Error('No matching handler');
    return response;
  });
  vi.stubGlobal('fetch', fetchSummary);
  const { client, result } = renderSummary();
  expect(result.current.isPending).toBe(true);
  await waitFor(() => expect(result.current.data?.classes).toBe(12));
  const original = result.current.data;

  const filters = { classId: '6-A', section: 'A', from: '2026-12-11', to: '2026-12-14' };
  act(() => {
    store.dispatch(updateDraft(filters));
  });
  expect(fetchSummary).toHaveBeenCalledTimes(1);
  expect(result.current.data).toBe(original);

  act(() => {
    store.dispatch(apply());
  });
  await waitFor(() => expect(result.current.data?.total).toBe(20));
  expect(result.current.data?.spark.total).toEqual([10, 10]);
  expect(client.getQueryData(attendanceKeys.summary({}))).toEqual(original);
  expect(client.getQueryData(attendanceKeys.summary(filters))).toEqual(result.current.data);

  act(() => {
    store.dispatch(reset());
  });
  await waitFor(() => expect(result.current.data).toEqual(original));
});

it('propagates summary request failures to the consumer', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ message: 'Unavailable' }, { status: 503 }));
  const { result } = renderSummary();
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toBeInstanceOf(ApiError);
  expect(result.current.error).toMatchObject({ status: 503 });
});
