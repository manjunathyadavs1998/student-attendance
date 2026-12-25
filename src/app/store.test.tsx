import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { afterEach, expect, it } from 'vitest';
import {
  apply,
  reset,
  selectAppliedFilters,
  selectDraftFilters,
  updateDraft,
} from '@/features/filters/filters.slice';
import { store, useAppDispatch, useAppSelector } from './store';

function Wrapper({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}

afterEach(() => {
  store.dispatch(reset());
});

it('exposes draft changes to controls before applying them to queries', () => {
  const { result } = renderHook(
    () => ({
      dispatch: useAppDispatch(),
      draft: useAppSelector(selectDraftFilters),
      applied: useAppSelector(selectAppliedFilters),
    }),
    { wrapper: Wrapper },
  );

  act(() => {
    result.current.dispatch(updateDraft({ section: 'B' }));
  });
  expect(result.current.draft).toEqual({ section: 'B' });
  expect(result.current.applied).toEqual({});

  act(() => {
    result.current.dispatch(apply());
  });
  expect(result.current.applied).toEqual({ section: 'B' });
});
