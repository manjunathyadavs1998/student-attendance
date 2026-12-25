import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AttendanceFilters } from '@/types/api';

interface FiltersState {
  draft: AttendanceFilters;
  applied: AttendanceFilters;
}

const initialState: FiltersState = { draft: {}, applied: {} };

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    updateDraft(state, { payload }: PayloadAction<AttendanceFilters>) {
      // Omitted fields stay unchanged. Explicit undefined clears a single filter.
      Object.assign(state.draft, payload);
      for (const key of Object.keys(payload) as (keyof AttendanceFilters)[]) {
        if (payload[key] === undefined) delete state.draft[key];
      }
    },
    apply(state) {
      state.applied = { ...state.draft };
    },
    reset() {
      return initialState;
    },
  },
  selectors: {
    selectDraftFilters: (state) => state.draft,
    selectAppliedFilters: (state) => state.applied,
  },
});

export const filtersReducer = filtersSlice.reducer;
export const { updateDraft, apply, reset } = filtersSlice.actions;
export const { selectDraftFilters, selectAppliedFilters } = filtersSlice.selectors;
