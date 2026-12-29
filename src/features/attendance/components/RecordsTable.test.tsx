import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import { attendanceRecordHandlers } from '@/mocks/handlers/attendance-records';
import { RecordsTable } from './RecordsTable';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function setup() {
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', (url: URL) => getResponse(attendanceRecordHandlers, new Request(url)));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RecordsTable filters={{ classId: '6-A' }} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

it('narrows records by roll number and restores the class after clearing', async () => {
  const user = setup();
  const search = screen.getByRole('searchbox');
  const table = within(await screen.findByRole('table'));
  expect(table.getByText('Kabir Verma')).toBeVisible();
  await user.type(search, 'STU-1001');
  await waitFor(() => expect(table.queryByText('Kabir Verma')).toBeNull());
  expect(table.getAllByText('Arjun Patel').length).toBeGreaterThan(1);
  await user.clear(search);
  expect(await table.findByText('Kabir Verma')).toBeVisible();
});
