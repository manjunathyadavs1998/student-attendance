import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { store } from '@/app/store';
import { reset, updateDraft } from '@/features/filters/filters.slice';
import { attendanceRecordHandlers } from '@/mocks/handlers/attendance-records';
import { attendanceStatsHandlers } from '@/mocks/handlers/attendance-stats';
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
  const handlers = [
    ...classStudentHandlers,
    ...attendanceStatsHandlers,
    ...attendanceRecordHandlers,
  ];
  vi.stubGlobal('fetch', async (url: URL) => getResponse(handlers, new Request(url)));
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
    const trigger = await screen.findByRole(
      'combobox',
      { name: /Student name/ },
      { timeout: 5000 },
    );
    await user.click(trigger);
    const search = screen.getByPlaceholderText('Name or roll number');
    await user.type(search, 'arjun');
    expect(await screen.findByRole('option', { name: /Arjun Patel/ })).toBeVisible();
    expect(screen.queryByRole('option', { name: /Arjun Iyer/ })).not.toBeInTheDocument();
    await user.clear(search);
    await user.type(search, 'stu-1002');
    await user.click(await screen.findByRole('option', { name: /Kabir Verma/ }));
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

  it('saves complete local date ranges, cancels partial edits and clears dates', async () => {
    setupDropdowns();
    const user = userEvent.setup();
    store.dispatch(updateDraft({ from: '2026-12-01', to: '2026-12-09', section: 'A' }));
    renderAt('/');
    const trigger = await screen.findByRole('button', { name: 'Date range' });
    const day = (n: string) => within(screen.getByRole('grid')).getByText(n);
    await user.click(trigger);
    await user.click(day('12'));
    await user.keyboard('{Escape}');
    expect(trigger).toHaveTextContent('Dec 01, 2026 – Dec 09, 2026');

    await user.click(trigger);
    await user.click(day('12'));
    await user.click(day('18'));
    expect(store.getState().filters).toEqual({
      draft: { from: '2026-12-12', to: '2026-12-18', section: 'A' },
      applied: {},
    });
    await user.click(trigger);
    await user.click(day('14'));
    await user.click(day('14'));
    expect(trigger).toHaveTextContent('Dec 14, 2026 – Dec 14, 2026');
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Clear dates' }));
    expect(trigger).toHaveTextContent('All dates');
    expect(store.getState().filters.draft).toStrictEqual({ section: 'A' });
  });

  it('changes only the draft status and removes it when All statuses is selected', async () => {
    setupDropdowns();
    const user = userEvent.setup();
    store.dispatch(updateDraft({ section: 'B' }));
    renderAt('/');
    const trigger = await screen.findByRole('combobox', { name: 'Attendance status' });
    expect(trigger).toHaveTextContent('All statuses');

    async function choose(name: string) {
      trigger.focus();
      await user.keyboard('{Enter}');
      await user.click(await screen.findByRole('option', { name }));
      expect(trigger).toHaveTextContent(name);
    }

    for (const name of ['Present', 'Absent', 'Late']) {
      await choose(name);
      expect(store.getState().filters).toEqual({
        draft: { section: 'B', status: name.toLowerCase() },
        applied: {},
      });
    }
    await choose('All statuses');
    expect(store.getState().filters.draft).toStrictEqual({ section: 'B' });
  });

  it('updates all four metrics on Apply and restores the full summary on Reset', async () => {
    const user = userEvent.setup();
    store.dispatch(updateDraft({ classId: '6-A', status: 'present' }));
    renderAt('/');
    const summary = await screen.findByRole('region', { name: 'Attendance summary' });
    expect(within(summary).getByText('12 classes')).toBeVisible();
    expect(within(summary).getAllByRole('img')).toHaveLength(4);

    await user.click(await screen.findByRole('button', { name: 'Apply filters' }));
    expect(await screen.findByText('1 class')).toBeVisible();
    const card = (name: string) => within(screen.getByRole('article', { name }));
    expect(card('Present').getByText('100.0% present')).toBeVisible();
    expect(card('Absent').getByText('0')).toBeVisible();
    expect(card('Late').getByText('0')).toBeVisible();
    expect(card('Total records').getByRole('img')).toHaveAccessibleName(/^Daily total counts/);

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(await screen.findByText('12 classes')).toBeVisible();
  });

  it('shows zero counts without charts when no records match', async () => {
    const user = userEvent.setup();
    store.dispatch(updateDraft({ to: '2000-01-01' }));
    renderAt('/');
    await user.click(await screen.findByRole('button', { name: 'Apply filters' }));
    expect(await screen.findByText('0 classes')).toBeVisible();
    expect(await screen.findByText('No matching records.')).toBeVisible();
    const summary = within(screen.getByRole('region', { name: 'Attendance summary' }));
    expect(summary.getAllByText('0')).toHaveLength(4);
    expect(summary.getByText('0.0% present')).toBeVisible();
    expect(summary.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders the Attendance Overview page title at /', async () => {
    renderAt('/');

    // getByRole finds elements the way assistive technology does: by role + accessible name
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Attendance Overview' }),
    ).toBeInTheDocument();
  });

  it('applies a draft, keeps later edits separate and resets both sets of filters', async () => {
    setupDropdowns();
    const user = userEvent.setup();
    const draft = {
      classId: '6-A',
      section: 'A',
      studentId: 's001',
      from: '2026-12-01',
      to: '2026-12-09',
      status: 'late',
    } as const;
    store.dispatch(updateDraft(draft));
    renderAt('/');
    const bar = within(await screen.findByRole('group', { name: 'Attendance filters' }));
    await user.click(bar.getByRole('button', { name: 'Apply filters' }));
    expect(store.getState().filters.applied).toEqual(draft);

    const status = bar.getByRole('combobox', { name: 'Attendance status' });
    status.focus();
    await user.keyboard('{Enter}');
    await user.click(await screen.findByRole('option', { name: 'Present' }));
    expect(store.getState().filters.draft.status).toBe('present');
    expect(store.getState().filters.applied).toEqual(draft);

    await user.click(bar.getByRole('button', { name: 'Reset filters' }));
    expect(store.getState().filters).toEqual({ draft: {}, applied: {} });
    for (const label of [
      'All classes',
      'All sections',
      'All students',
      'All dates',
      'All statuses',
    ]) {
      expect(bar.getByText(label)).toBeVisible();
    }
  });

  it('shows the notifications bell in the header on every page', () => {
    renderAt('/students');

    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: /^Notifications/ }),
    ).toBeInTheDocument();
  });

  it('opens Students', async () => {
    renderAt('/students');
    expect(await screen.findByRole('heading', { name: 'Students', level: 1 })).toBeVisible();
  });
  it('opens Attendance', async () => {
    renderAt('/attendance');
    expect(await screen.findByRole('heading', { name: 'Attendance', level: 1 })).toBeVisible();
  });
  it('opens Classes', async () => {
    renderAt('/classes');
    expect(await screen.findByRole('heading', { name: 'Classes', level: 1 })).toBeVisible();
  });
  it('opens Reports', async () => {
    renderAt('/reports');
    expect(await screen.findByRole('heading', { name: 'Reports', level: 1 })).toBeVisible();
  });
  it('opens Analytics', async () => {
    renderAt('/analytics');
    expect(await screen.findByRole('heading', { name: 'Analytics', level: 1 })).toBeVisible();
  });
  // it.each runs the same test once per row
  it.each([['/settings', 'Settings']])(
    'renders the %s placeholder page titled "%s"',
    async (path, title) => {
      renderAt(path);

      expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
      expect(screen.getByText('This page is coming soon.')).toBeInTheDocument();
    },
  );

  it('renders the not-found page inside the shell for an unknown path', async () => {
    renderAt('/does-not-exist');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});
