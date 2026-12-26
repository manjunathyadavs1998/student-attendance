import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse, http, HttpResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { TrendChart } from './TrendChart';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('retries, plots the latest seven days and updates when applied filters change', async () => {
  const user = userEvent.setup();
  const days = Array.from({ length: 8 }, (_, i) => ({
    date: `2026-12-${i + 10}`,
    presentPct: 90 + i,
    absentPct: 8 - i,
  }));
  let failed = false;
  const handler = http.get('/api/attendance/trend', ({ request }) => {
    if (!failed) {
      failed = true;
      return HttpResponse.error();
    }
    return HttpResponse.json(
      new URL(request.url).searchParams.get('classId') === '6-A' ? days : [],
    );
  });
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', (url: URL) => getResponse([handler], new Request(url)));
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(176);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const chart = (classId: string) => (
    <QueryClientProvider client={client}>
      <TrendChart filters={{ classId }} />
    </QueryClientProvider>
  );
  const { rerender } = render(chart('6-A'));
  expect(screen.getByRole('status')).toHaveTextContent('Loading attendance trend');
  await user.click(await screen.findByRole('button', { name: 'Retry trend' }));
  expect(await screen.findByText('Last 7 school days')).toBeVisible();
  expect(screen.queryByText('2026-12-10')).toBeNull();
  expect(screen.getByRole('row', { name: '2026-12-17 97.0% 1.0%' })).toBeInTheDocument();
  const card = screen.getByRole('region', { name: 'Attendance Trend' });
  for (const key of ['present', 'absent']) {
    expect(card.querySelectorAll(`svg circle[fill="var(--color-${key})"]`)).toHaveLength(7);
  }
  rerender(chart('6-B'));
  expect(await screen.findByText('No attendance data for these filters.')).toBeVisible();
  expect(screen.queryByRole('table')).toBeNull();
});
