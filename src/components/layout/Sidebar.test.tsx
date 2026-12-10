import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Sidebar } from './Sidebar';

// The sidebar next to a tiny stand-in for the page, so we can watch the URL change.
function renderSidebarAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar />
      <Routes>
        <Route path="*" element={<p>page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

const LABELS = [
  'Dashboard',
  'Students',
  'Classes',
  'Attendance',
  'Analytics',
  'Reports',
  'Settings',
];

describe('Sidebar', () => {
  it('renders a link for every page, with the right URL', () => {
    renderSidebarAt('/');

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('aria-label'))).toEqual(
      LABELS,
    );
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Students' })).toHaveAttribute('href', '/students');
  });

  it('marks only the link for the current URL as active (aria-current)', () => {
    renderSidebarAt('/students');

    expect(screen.getByRole('link', { name: 'Students' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Classes' })).not.toHaveAttribute('aria-current');
  });

  it('does not treat "/" as active on other pages (the `end` prop)', () => {
    renderSidebarAt('/settings');

    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
  });

  it('moves the active state when a link is clicked', async () => {
    const user = userEvent.setup();
    renderSidebarAt('/');
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('link', { name: 'Reports' }));

    expect(screen.getByRole('link', { name: 'Reports' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
  });

  it('exposes a labelled navigation landmark', () => {
    renderSidebarAt('/');

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });
});
