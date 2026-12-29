import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RecordsQuery } from '@/types/api';

type Preferences = Required<Pick<RecordsQuery, 'sort' | 'pageSize'>>;
interface TablePrefs extends Preferences {
  save: (changes: Partial<Preferences>) => void;
}

export const useTablePrefs = create<TablePrefs>()(
  persist(
    (set) => ({
      sort: 'date:desc',
      pageSize: 10,
      save: (changes) => set(changes),
    }),
    { name: 'attendly-table', partialize: ({ sort, pageSize }) => ({ sort, pageSize }) },
  ),
);
