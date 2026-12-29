import { act, renderHook } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import { useMediaQuery } from './useMediaQuery';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('tracks media changes and cleans up when the query changes or unmounts', () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  const remove = vi.spyOn(media, 'removeEventListener');
  vi.stubGlobal('matchMedia', () => media);
  const { result, rerender, unmount } = renderHook((query: string) => useMediaQuery(query), {
    initialProps: '(max-width: 767px)',
  });
  expect(result.current).toBe(false);
  act(() => {
    media.matches = true;
    media.dispatchEvent(new Event('change'));
  });
  expect(result.current).toBe(true);
  rerender('(max-width: 500px)');
  expect(remove).toHaveBeenCalledTimes(1);
  unmount();
  expect(remove).toHaveBeenCalledTimes(2);
});
