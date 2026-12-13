import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App';

// Tests have no browser URL, so MemoryRouter keeps the "current location" in memory.
// `initialEntries` is the URL we pretend the user is on.
function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders the Attendance Overview page title at /', () => {
    renderAt('/');

    // getByRole finds elements the way assistive technology does: by role + accessible name
    expect(
      screen.getByRole('heading', { level: 1, name: 'Attendance Overview' }),
    ).toBeInTheDocument();
  });

  it('renders the Button preview at / (temporary, removed with the app shell)', () => {
    renderAt('/');

    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset filters' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    // 7 buttons in the preview. `within` limits the search to <main>, so the header's
    // notification button (and anything else in the shell) isn't counted.
    expect(within(screen.getByRole('main')).getAllByRole('button')).toHaveLength(7);
  });

  it('shows the notifications bell in the header on every page', () => {
    renderAt('/students');

    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: /^Notifications/ }),
    ).toBeInTheDocument();
  });

  // it.each runs the same test once per row
  it.each([
    ['/students', 'Students'],
    ['/classes', 'Classes'],
    ['/attendance', 'Attendance'],
    ['/analytics', 'Analytics'],
    ['/reports', 'Reports'],
    ['/settings', 'Settings'],
  ])('renders the %s placeholder page titled "%s"', (path, title) => {
    renderAt(path);

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText('This page is coming soon.')).toBeInTheDocument();
  });

  it('renders the not-found page inside the shell for an unknown path', () => {
    renderAt('/does-not-exist');

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});
