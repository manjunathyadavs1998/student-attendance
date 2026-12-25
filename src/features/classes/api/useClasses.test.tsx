import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { getResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import classes from '@/mocks/data/classes.json';
import { classStudentHandlers } from '@/mocks/handlers/classes-students';
import { classKeys, useClasses } from './useClasses';

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { client, wrapper: Wrapper };
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', '/api');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('shares one request between consumers and caches the returned classrooms', async () => {
  const fetchClasses = vi.fn<typeof fetch>(async (url, init) => {
    const response = await getResponse(classStudentHandlers, new Request(url, init));
    if (!response) throw new Error('No matching handler');
    return response;
  });
  vi.stubGlobal('fetch', fetchClasses);
  const { client, wrapper } = setup();
  const first = renderHook(useClasses, { wrapper });
  const second = renderHook(useClasses, { wrapper });

  expect(first.result.current.isPending).toBe(true);
  await waitFor(() => {
    expect(first.result.current.data).toEqual(classes);
    expect(second.result.current.data).toEqual(classes);
  });
  expect(fetchClasses).toHaveBeenCalledTimes(1);
  expect(client.getQueryData(classKeys.list())).toEqual(classes);
});

it('exposes API errors to the caller', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ message: 'Unavailable' }, { status: 503 }));
  const { wrapper } = setup();
  const { result } = renderHook(useClasses, { wrapper });

  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toBeInstanceOf(ApiError);
  expect(result.current.error).toMatchObject({ status: 503, message: 'Unavailable' });
});

it('cancels a pending request when the last consumer unmounts', () => {
  const pending = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', pending);
  const { wrapper } = setup();
  const { unmount } = renderHook(useClasses, { wrapper });
  const signal = pending.mock.calls[0]?.[1]?.signal;

  expect(signal?.aborted).toBe(false);
  unmount();
  expect(signal?.aborted).toBe(true);
});
