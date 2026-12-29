import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse, http, HttpResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { BreakdownDonut } from './BreakdownDonut';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function setup() {
  const handler = http.get('/api/attendance/breakdown', ({ request }) => {
    const section = new URL(request.url).searchParams.get('section');
    const counts = section === 'A' ? [1, 6, 1] : section === 'B' ? [0, 0, 1] : [0, 0, 0];
    const total = counts.reduce((sum, count) => sum + count, 0);
    return HttpResponse.json(
      counts.map((count, index) => ({
        status: ['late', 'present', 'absent'][index],
        count,
        pct: total ? (count * 100) / total : 0,
      })),
    );
  });
  vi.stubEnv('VITE_API_URL', '/api');
  const request = vi.fn((url: URL) => getResponse([handler], new Request(url)));
  vi.stubGlobal('fetch', request);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(192);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(192);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const chart = (section: string) => (
    <QueryClientProvider client={client}>
      <BreakdownDonut filters={{ section }} />
    </QueryClientProvider>
  );
  return { request, chart };
}

it('shows the present rate regardless of slice order and updates for applied filters', async () => {
  const { chart } = setup();
  const { rerender } = render(chart('A'));
  expect(screen.getByRole('status')).toHaveTextContent('Loading attendance breakdown');
  const ring = await screen.findByRole('img', {
    name: 'Late: 12.5%, Present: 75.0%, Absent: 12.5%',
  });
  expect(within(ring).getByText('75%')).toBeVisible();
  for (const status of ['present', 'absent', 'late']) {
    expect(ring.querySelector(`path[fill="var(--color-${status})"]`)).toBeInTheDocument();
  }
  rerender(chart('B'));
  expect(await screen.findByText('0%')).toBeVisible();
  expect(screen.getByRole('img')).toHaveAccessibleName(/Absent: 100.0%/);
  rerender(chart('C'));
  expect(await screen.findByText('No attendance records match these filters.')).toBeVisible();
  expect(screen.queryByRole('img')).toBeNull();
});

it('pairs each status with its percentage and count as filters change', async () => {
  const { chart } = setup();
  const { rerender } = render(chart('A'));
  const legend = await screen.findByRole('list', { name: 'Attendance by status' });
  const rows = within(legend).getAllByRole('listitem');
  expect(rows).toHaveLength(3);
  expect(rows[0]).toHaveTextContent(/Late\s*12\.5% \(1\)/);
  expect(rows[1]).toHaveTextContent(/Present\s*75\.0% \(6\)/);
  expect(rows[2]).toHaveTextContent(/Absent\s*12\.5% \(1\)/);

  rerender(chart('B'));
  expect(await screen.findByText('100.0% (1)')).toBeVisible();
  expect(screen.getAllByText('0.0% (0)')).toHaveLength(2);

  rerender(chart('C'));
  await screen.findByText('No attendance records match these filters.');
  expect(screen.queryByRole('list')).toBeNull();
});

it('retries a failed breakdown request', async () => {
  const user = userEvent.setup();
  const { request, chart } = setup();
  request.mockResolvedValueOnce(new Response(null, { status: 503 }));
  render(chart('A'));
  await user.click(await screen.findByRole('button', { name: 'Retry breakdown' }));
  expect(await screen.findByText('75%')).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});
