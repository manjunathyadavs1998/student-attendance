import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { expect, it } from 'vitest';
import { store, useAppDispatch, useAppSelector } from './store';

function Wrapper({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}

it('reads the same store through the typed selector and dispatch hooks', () => {
  const { result } = renderHook(
    () => ({
      dispatch: useAppDispatch(),
      keys: useAppSelector((state) => Object.keys(state).join(',')),
    }),
    { wrapper: Wrapper },
  );

  const state = result.current.dispatch((_dispatch, getState) => getState());
  expect(state).toBe(store.getState());
  expect(result.current.keys).toBe(Object.keys(state).join(','));
});
