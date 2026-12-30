import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { it, expect, vi, afterEach } from 'vitest';
import { StudentForm } from './StudentForm';

afterEach(() => {
  vi.unstubAllGlobals();
});
it('keeps edits after a duplicate roll number error and closes on success', async () => {
  const user = userEvent.setup();
  const close = vi.fn();
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ message: 'Roll number already in use' }, { status: 400 }),
    )
    .mockResolvedValueOnce(Response.json({ id: 's1' }));
  vi.stubGlobal('fetch', request);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StudentForm rooms={[{ id: '6-A', grade: 6, section: 'A' }]} student={null} onClose={close} />
    </QueryClientProvider>,
  );
  await user.type(screen.getByLabelText('Student name'), 'Tara');
  await user.type(screen.getByLabelText('Roll number'), '12');
  await user.selectOptions(screen.getByRole('combobox'), '6-A');
  await user.click(screen.getByText('Save student'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Roll number already in use');
  expect(screen.getByLabelText('Student name')).toHaveValue('Tara');
  expect(screen.getByRole('combobox')).toHaveValue('6-A');
  await user.type(screen.getByLabelText('Roll number'), '3');
  await user.click(screen.getByText('Save student'));
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
});
