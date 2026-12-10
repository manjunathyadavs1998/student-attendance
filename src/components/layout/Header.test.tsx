import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Header } from './Header';

function renderHeader(props: Parameters<typeof Header>[0] = {}) {
  return render(
    <MemoryRouter>
      <Header {...props} />
    </MemoryRouter>,
  );
}

describe('Header', () => {
  it('shows the brand name and subtitle', () => {
    renderHeader();

    expect(screen.getByText('Attendly')).toBeInTheDocument();
    expect(screen.getByText('Student Attendance System')).toBeInTheDocument();
  });

  it('is a banner landmark', () => {
    renderHeader();

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('links the brand back to the dashboard', () => {
    renderHeader();

    const link = screen.getByRole('link', { name: 'Attendly home' });
    expect(link).toHaveAttribute('href', '/');
  });

  it('merges a className from the parent without losing its own classes', () => {
    renderHeader({ className: 'col-span-2' });

    expect(screen.getByRole('banner')).toHaveClass('col-span-2', 'h-20', 'bg-surface');
  });

  it('lets the parent override a default class (cn + tailwind-merge)', () => {
    renderHeader({ className: 'h-24' });

    expect(screen.getByRole('banner')).toHaveClass('h-24');
    expect(screen.getByRole('banner')).not.toHaveClass('h-20');
  });
});
