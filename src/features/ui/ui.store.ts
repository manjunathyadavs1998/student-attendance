import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Client-side UI preferences. Server data does NOT belong here (that's TanStack Query). */
interface UiState {
  dark: boolean;
  toggleDark: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

/**
 * A Zustand store is a hook: `useUiStore(selector)`. Components subscribe to just the slice
 * they select and re-render only when that slice changes (no Provider needed).
 *
 *   const collapsed = useUiStore((s) => s.sidebarCollapsed); // re-renders on change
 *   const toggle = useUiStore((s) => s.toggleSidebar);       // stable function, never re-renders
 */
export const useUiStore = create<UiState>()(
  // persist: saves to localStorage on every change and restores it on page load
  persist(
    (set) => ({
      dark: false,
      toggleDark: () => set((state) => ({ dark: !state.dark })),
      sidebarCollapsed: false,
      // set() merges the returned object into state; passing a function reads the current state
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: 'attendly-ui', // the localStorage key
      version: 1, // bump (and add `migrate`) if the saved shape ever changes
      // Save the data only: functions can't be stored as JSON, and are recreated on load anyway
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed, dark: state.dark }),
    },
  ),
);
