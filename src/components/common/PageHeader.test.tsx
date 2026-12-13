import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('renders the title as the level-1 heading', () => {
    render(<PageHeader title="Attendance Overview" />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Attendance Overview' }),
    ).toBeInTheDocument();
  });

  it('shows the description only when one is given', () => {
    const { rerender } = render(<PageHeader title="Students" />);
    expect(screen.queryByText('All enrolled students')).not.toBeInTheDocument();

    rerender(<PageHeader title="Students" description="All enrolled students" />);
    expect(screen.getByText('All enrolled students')).toBeInTheDocument();
  });

  it('renders nested children as page actions', () => {
    render(
      <PageHeader title="Students">
        <button type="button">Add student</button>
      </PageHeader>,
    );

    expect(screen.getByRole('button', { name: 'Add student' })).toBeInTheDocument();
  });
});
