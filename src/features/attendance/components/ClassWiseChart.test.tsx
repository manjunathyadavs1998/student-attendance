import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse, http, HttpResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { ClassWiseChart } from './ClassWiseChart';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('retries class averages, highlights only grades below 75% and follows filters', async () => {
  const user = userEvent.setup();
  const handler = http.get('/api/attendance/class-wise', ({ request }) => {
    if (new URL(request.url).searchParams.get('section') !== 'A') return HttpResponse.json([]);
    return HttpResponse.json([
      { grade: 6, avgPct: 74.9 },
      { grade: 7, avgPct: 75 },
      { grade: 8, avgPct: 100 },
    ]);
  });
  vi.stubEnv('VITE_API_URL', '/api');
  const request = vi.fn((url: URL) => getResponse([handler], new Request(url)));
  request.mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', request);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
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
      <ClassWiseChart filters={{ section }} />
    </QueryClientProvider>
  );
  const { rerender } = render(chart('A'));
  expect(screen.getByRole('status')).toHaveTextContent('Loading class averages');
  await user.click(await screen.findByRole('button', { name: 'Retry class averages' }));
  const image = await screen.findByRole('img', {
    name: 'Class 6: 74.9% (below 75%), Class 7: 75%, Class 8: 100%',
  });
  expect(within(image).getByText('74.9%')).toBeVisible();
  expect(image.querySelectorAll('path[fill="var(--color-below)"]')).toHaveLength(1);
  expect(image.querySelectorAll('path[fill="var(--color-average)"]')).toHaveLength(2);
  rerender(chart('B'));
  expect(await screen.findByText('No classes match these filters.')).toBeVisible();
  expect(screen.queryByRole('img')).toBeNull();
});
