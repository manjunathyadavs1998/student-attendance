import { MemoryRouter } from 'react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { UserMenu } from './UserMenu';

describe('UserMenu', () => {
  it('shows the name, role and initials', () => {
    render(
      <MemoryRouter>
        <UserMenu name="Admin User" role="School Administrator" />
      </MemoryRouter>,
    );

    expect(screen.getByText('School Administrator')).toBeInTheDocument();
    expect(screen.getByText('AU')).toBeInTheDocument();
  });

  it('keeps the menu closed until the trigger is clicked', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <UserMenu name="Admin" role="School Administrator" />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('menuitem', { name: 'Reports' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Admin account menu' }));

    expect(screen.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute('href', '/settings');
    expect(screen.getByRole('menuitem', { name: 'Reports' })).toHaveAttribute('href', '/reports');
  });

  it('closes the menu on Escape', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <UserMenu name="Admin" role="School Administrator" />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Admin account menu' }));
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
