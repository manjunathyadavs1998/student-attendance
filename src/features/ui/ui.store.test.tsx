import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useUiStore } from './ui.store';

const STORAGE_KEY = 'attendly-ui';

// A store is a module-level singleton, so state would leak between tests. Reset both the
// in-memory state and the saved copy before each one.
beforeEach(() => {
  localStorage.clear();
  useUiStore.setState({ sidebarCollapsed: false, dark: false });
});

describe('useUiStore: state and actions', () => {
  it('starts expanded', () => {
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
  });

  it('toggleSidebar flips the value each time', () => {
    useUiStore.getState().toggleSidebar();
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);

    useUiStore.getState().toggleSidebar();
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
  });

  it('setSidebarCollapsed sets an explicit value', () => {
    useUiStore.getState().setSidebarCollapsed(true);
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
  });
});

describe('useUiStore: persistence', () => {
  it('saves only the data (not the action functions) to localStorage', () => {
    useUiStore.getState().setSidebarCollapsed(true);

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({
      state: { sidebarCollapsed: true, dark: false },
      version: 1,
    });
  });

  it('persists the theme independently of sidebar state', () => {
    useUiStore.getState().toggleDark();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').state.dark).toBe(true);
  });
  it('restores the saved value on load (rehydrate)', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { sidebarCollapsed: true }, version: 1 }),
    );

    await useUiStore.persist.rehydrate(); // what happens automatically on a page reload

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    // the actions survive rehydration because only data was saved
    expect(typeof useUiStore.getState().toggleSidebar).toBe('function');
  });
});

describe('useUiStore: in a component', () => {
  // A throwaway component: subscribes with a selector and calls an action.
  function Probe() {
    const collapsed = useUiStore((state) => state.sidebarCollapsed);
    const toggle = useUiStore((state) => state.toggleSidebar);
    return <button onClick={toggle}>{collapsed ? 'collapsed' : 'expanded'}</button>;
  }

  it('re-renders when the selected value changes', async () => {
    const user = userEvent.setup();
    render(<Probe />);
    expect(screen.getByRole('button')).toHaveTextContent('expanded');

    await user.click(screen.getByRole('button'));

    expect(screen.getByRole('button')).toHaveTextContent('collapsed');
  });

  it('updates components when the store changes from outside React', () => {
    render(<Probe />);

    // act() tells React "a state update is happening here", so it flushes before we assert
    act(() => useUiStore.getState().setSidebarCollapsed(true));

    expect(screen.getByRole('button')).toHaveTextContent('collapsed');
  });
});
