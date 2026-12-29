import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import userEvent from '@testing-library/user-event';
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
  it('puts the skip link first and returns focus after closing mobile navigation', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    try {
      renderShellAt('/one');
      await user.tab();
      expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
      await user.tab();
      const menu = screen.getByRole('button', { name: 'Open navigation' });
      expect(menu).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(await screen.findByRole('dialog', { name: 'Navigation' })).toBeVisible();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).toBeNull();
      await vi.waitFor(() => expect(menu).toHaveFocus());
    } finally {
      vi.unstubAllGlobals();
    }
  });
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
