import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppShell } from './AppShell';

function renderShellAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        {/* A layout route has no `path`: it wraps its children and renders them at <Outlet /> */}
        <Route element={<AppShell />}>
          <Route path="/one" element={<p>Page one</p>} />
          <Route path="/two" element={<p>Page two</p>} />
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
});
