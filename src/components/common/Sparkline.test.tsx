import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Sparkline } from './Sparkline';

it('describes the most recent eight counts in chronological order, including zeros', () => {
  render(<Sparkline variant="late" values={[10, 9, 3, 1, 0, 2, 7, 1, 2, 4]} />);
  expect(
    screen.getByRole('img', {
      name: 'Daily late counts, oldest to newest: 3, 1, 0, 2, 7, 1, 2, 4',
    }),
  ).toBeVisible();
});

it('distinguishes an empty series from a day with zero absences', () => {
  const { rerender } = render(<Sparkline variant="absent" values={[]} />);
  expect(screen.queryByRole('img')).not.toBeInTheDocument();

  rerender(<Sparkline variant="absent" values={[0]} />);
  expect(
    screen.getByRole('img', { name: 'Daily absent counts, oldest to newest: 0' }),
  ).toBeVisible();
});
