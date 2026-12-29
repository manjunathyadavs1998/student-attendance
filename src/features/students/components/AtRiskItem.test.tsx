import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';
import { AtRiskItem } from './AtRiskItem';

it('labels the attendance meter and includes class and percentage', () => {
  const student = { id: 's1', name: 'Arjun Patel', classId: '6-A', rollNo: 'STU-1001' };
  render(
    <ul>
      <AtRiskItem entry={{ student, classLabel: '6-A', pct: 67.5 }} />
    </ul>,
  );
  expect(screen.getByRole('meter', { name: 'Arjun Patel attendance' })).toHaveAttribute(
    'aria-valuenow',
    '67.5',
  );
  expect(screen.getByText('67.5%')).toBeVisible();
  expect(screen.getByText(/6-A/)).toBeVisible();
});
