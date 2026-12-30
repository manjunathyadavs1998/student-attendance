import { createContext } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Preferences {
  threshold: number;
  setThreshold: (value: number) => void;
}
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      threshold: 75,
      setThreshold: (threshold) => set({ threshold }),
    }),
    { name: 'attendly-attention' },
  ),
);

export const SettingsContext = createContext<Preferences>(usePreferences.getState());
