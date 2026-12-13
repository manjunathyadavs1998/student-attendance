import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from './AppShell';

function Crash(): never {
  throw new Error('boom');
}

function renderShellAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        {/* A layout route has no `path`: it wraps its children and renders them at <Outlet /> */}
        <Route element={<AppShell />}>
          <Route path="/one" element={<p>Page one</p>} />
          <Route path="/two" element={<p>Page two</p>} />
          <Route path="/crash" element={<Crash />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('AppShell', () => {
  it('renders the header and sidebar frames', () => {
    renderShellAt('/one');

    expect(screen.getByRole('banner')).toBeInTheDocument(); // <header>
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeInTheDocument(); // <aside>
  });

  it('renders the matching child route inside the shell via <Outlet />', () => {
    renderShellAt('/one');

    expect(screen.getByText('Page one')).toBeInTheDocument();
    expect(screen.queryByText('Page two')).not.toBeInTheDocument();
  });

  it('swaps only the page when the URL changes, keeping the same shell', () => {
    renderShellAt('/two');

    expect(screen.getByText('Page two')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('shows the error fallback for a crashing page but keeps the shell usable', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React logs caught errors
    renderShellAt('/crash');

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
