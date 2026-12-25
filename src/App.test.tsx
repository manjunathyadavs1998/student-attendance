import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { store } from '@/app/store';
import { reset, updateDraft } from '@/features/filters/filters.slice';
import { classStudentHandlers } from '@/mocks/handlers/classes-students';
import App from './App';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  store.dispatch(reset());
});

// Tests have no browser URL, so MemoryRouter keeps the "current location" in memory.
// `initialEntries` is the URL we pretend the user is on.
function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', async (url: URL) => getResponse(classStudentHandlers, new Request(url)));
  return render(
    <Provider store={store}>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>,
  );
}

describe('App', () => {
  function setupDropdowns() {
    // Radix and Command rely on browser layout APIs missing in jsdom.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const original = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = vi.fn();
    onTestFinished(() => {
      HTMLElement.prototype.scrollIntoView = original;
    });
  }

  it('searches the draft classroom by name or roll number and clears a selection', async () => {
    setupDropdowns();
    store.dispatch(updateDraft({ classId: '6-A', section: 'A' }));
    const user = userEvent.setup();
    renderAt('/');
    const trigger = await screen.findByRole('combobox', { name: /Student name/ });
    await user.click(trigger);
    const search = screen.getByPlaceholderText('Name or roll number');
    await user.type(search, 'arjun');
    expect(await screen.findByText('Arjun Patel')).toBeVisible();
    expect(screen.queryByText('Arjun Iyer')).not.toBeInTheDocument();
    await user.clear(search);
    await user.type(search, 'stu-1002');
    await user.click(await screen.findByText('Kabir Verma'));
    expect(trigger).toHaveTextContent('Kabir Verma');
    expect(store.getState().filters.draft.studentId).toBe('s002');
    expect(store.getState().filters.applied).toEqual({});
    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: 'All students' }));
    expect(store.getState().filters.draft).toEqual({ classId: '6-A', section: 'A' });
  });

  it('edits the draft classroom and falls back to a valid section when changing grades', async () => {
    setupDropdowns();
    const user = userEvent.setup();
    renderAt('/');
    const grade = await screen.findByRole('combobox', { name: 'Class' });
    const section = screen.getByRole('combobox', { name: 'Section' });

    async function choose(trigger: HTMLElement, name: string) {
      trigger.focus();
      await user.keyboard('{Enter}');
      await user.click(await screen.findByRole('option', { name }));
    }

    await choose(grade, 'Class 10');
    await choose(section, 'Section B');
    expect(store.getState().filters).toEqual({
      draft: { classId: '10-B', section: 'B' },
      applied: {},
    });
    await choose(grade, 'Class 11');
    expect(section).toHaveTextContent('Section A');
    expect(store.getState().filters.draft.classId).toBe('11-A');
    await choose(grade, 'All classes');
    expect(store.getState().filters.draft).toEqual({});
  });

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
