import { useQueryClient } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { QueryProvider } from './QueryProvider';

it('keeps cached data across renders and isolates separate app instances', () => {
  const first = renderHook(() => useQueryClient(), { wrapper: QueryProvider });
  const key = ['classes'];
  first.result.current.setQueryData(key, ['6-A']);

  first.rerender();
  expect(first.result.current.getQueryData(key)).toEqual(['6-A']);
  first.unmount();

  const second = renderHook(() => useQueryClient(), { wrapper: QueryProvider });
  expect(second.result.current.getQueryData(key)).toBeUndefined();
});
