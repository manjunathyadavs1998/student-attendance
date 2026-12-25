import { render, screen, within } from '@testing-library/react';
import { UserCheck, Users } from 'lucide-react';
import { expect, it } from 'vitest';
import { StatCard } from './StatCard';

it('labels each metric independently and displays formatted values and zero counts', () => {
  render(
    <>
      <StatCard icon={Users} title="Total Students" value="1,240" caption="12 classes" />
      <StatCard
        icon={UserCheck}
        variant="present"
        title="Present Today"
        value={0}
        caption="0% present"
      >
        <svg role="img" aria-label="Daily attendance" />
      </StatCard>
    </>,
  );

  const total = within(screen.getByRole('article', { name: 'Total Students' }));
  expect(total.getByText('1,240')).toBeVisible();
  expect(total.getByText('12 classes')).toBeVisible();
  expect(total.queryByRole('img')).not.toBeInTheDocument();

  const present = within(screen.getByRole('article', { name: 'Present Today' }));
  expect(present.getByText('0')).toBeVisible();
  expect(present.getByText('0% present')).toBeVisible();
  expect(present.getByRole('img', { name: 'Daily attendance' })).toBeVisible();
});
