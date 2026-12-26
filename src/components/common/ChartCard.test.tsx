import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ChartCard } from './ChartCard';

it('associates each chart with its own heading, optional description and content', () => {
  render(
    <>
      <ChartCard title="Attendance Trend" subtitle="Last 7 days">
        <svg role="img" aria-label="Present and absent percentages" />
      </ChartCard>
      <ChartCard title="Attendance Breakdown">
        <p>No attendance records</p>
      </ChartCard>
    </>,
  );

  const trend = screen.getByRole('region', { name: 'Attendance Trend' });
  expect(trend).toHaveAccessibleDescription('Last 7 days');
  expect(within(trend).getByRole('heading', { level: 2 })).toHaveTextContent('Attendance Trend');
  expect(within(trend).getByRole('img', { name: 'Present and absent percentages' })).toBeVisible();

  const breakdown = screen.getByRole('region', { name: 'Attendance Breakdown' });
  expect(breakdown).not.toHaveAccessibleDescription();
  expect(within(breakdown).getByText('No attendance records')).toBeVisible();
});
