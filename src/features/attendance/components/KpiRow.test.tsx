import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { attendanceStatsHandlers } from '@/mocks/handlers/attendance-stats';
import { attendanceKeys } from '../api/attendanceKeys';
import { KpiRow } from './KpiRow';

const filters = { classId: '6-A' };

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const request = vi.fn<typeof fetch>(async (url, init) => {
    const response = await getResponse(attendanceStatsHandlers, new Request(url, init));
    if (!response) throw new Error('No matching handler');
    return response;
  });
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', request);
  return { client, request };
}

function renderRow(client: QueryClient) {
  render(
    <QueryClientProvider client={client}>
      <KpiRow filters={filters} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('announces loading, reports an initial failure and retries with the same filters', async () => {
  const user = userEvent.setup();
  const { client, request } = setup();
  request.mockResolvedValueOnce(new Response(null, { status: 503 }));
  renderRow(client);
  expect(screen.getByRole('status')).toHaveTextContent('Loading attendance summary');
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('1 class')).toBeVisible();
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(2);
});

it('keeps cached cards visible after a failed refresh and clears the warning on retry', async () => {
  const user = userEvent.setup();
  const { client, request } = setup();
  renderRow(client);
  expect(await screen.findByText('1 class')).toBeVisible();

  request.mockRejectedValueOnce(new TypeError('Offline'));
  await act(async () => {
    await client.invalidateQueries({ queryKey: attendanceKeys.summary(filters) });
  });
  expect(await screen.findByRole('alert')).toHaveTextContent('Showing the last available summary');
  expect(screen.getAllByRole('article')).toHaveLength(4);
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  expect(screen.getByText('1 class')).toBeVisible();
});
