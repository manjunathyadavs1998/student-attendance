import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse, http, HttpResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { TrendChart } from './TrendChart';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('retries, shows seven days with keyboard tooltips and clears them on filter changes', async () => {
  const user = userEvent.setup();
  const days = Array.from({ length: 8 }, (_, i) => ({
    date: `2026-12-${i + 10}`,
    presentPct: i === 1 ? 91.5 : 90 + i,
    absentPct: i === 1 ? 0 : 8 - i,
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
  expect(screen.queryByRole('tooltip')).toBeNull();
  await user.tab();
  expect(within(card).getByRole('application')).toHaveFocus();
  const tooltip = await screen.findByRole('tooltip');
  expect(tooltip).toHaveTextContent('Dec 11, 2026');
  expect(tooltip).toHaveTextContent(/Present\s*91\.5%/);
  expect(tooltip).toHaveTextContent(/Absent\s*0%/);
  await user.keyboard('{ArrowRight}');
  expect(await screen.findByText('Dec 12, 2026')).toBeVisible();
  expect(tooltip).toHaveTextContent(/Present\s*92%/);
  expect(tooltip).toHaveTextContent(/Absent\s*6%/);
  rerender(chart('6-B'));
  expect(await screen.findByText('No attendance data for these filters.')).toBeVisible();
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.queryByRole('tooltip')).toBeNull();
});
