import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import AttendancePage from './AttendancePage';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('rolls back a failed mark and shows the saved status after retry', async () => {
  const user = userEvent.setup();
  const student = { id: 's1', name: 'Tara Rao', rollNo: '101', classId: '6-A' };
  let status = 'present';
  let writes = 0;
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', async (url: URL, options: RequestInit) => {
    if (url.pathname === '/api/classes') return Response.json([{ id: '6-A' }]);
    if (url.pathname === '/api/attendance/register') return Response.json([{ student, status }]);
    if (url.pathname === '/api/attendance/marks' && options.method === 'PUT') {
      if (++writes === 1) return new Response(null, { status: 503 });
      const mark = JSON.parse(String(options.body));
      status = mark.status;
      return Response.json(mark);
    }
    throw new Error('Unexpected request');
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <AttendancePage />
    </QueryClientProvider>,
  );
  const row = within(await screen.findByRole('group', { name: 'Tara Rao attendance' }));
  const late = row.getByRole('button', { name: /late/i });
  await user.click(late);
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not save Tara Rao');
  await waitFor(() =>
    expect(row.getByRole('button', { name: /present/i, pressed: true })).toBeEnabled(),
  );
  await user.click(late);
  await waitFor(() => {
    expect(late).toBeEnabled();
    expect(late).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('alert')).toBeNull();
  });
  expect(status).toBe('late');
});
