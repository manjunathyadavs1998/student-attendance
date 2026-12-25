import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useDebounce } from './useDebounce';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

it('returns the initial value immediately and waits for the last edit', () => {
  const { result, rerender } = renderHook((text: string) => useDebounce(text), {
    initialProps: 'A',
  });
  expect(result.current).toBe('A');

  rerender('Ar');
  advance(200);
  rerender('Arjun');
  advance(299);
  expect(result.current).toBe('A');
  advance(1);
  expect(result.current).toBe('Arjun');
});

it('restarts a pending update when the delay changes', () => {
  const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
    initialProps: { value: 1, delay: 100 },
  });
  rerender({ value: 2, delay: 100 });
  advance(50);
  rerender({ value: 2, delay: 200 });
  advance(199);
  expect(result.current).toBe(1);
  advance(1);
  expect(result.current).toBe(2);
});

it('clears a pending timer when the component unmounts', () => {
  const { rerender, unmount } = renderHook((text: string) => useDebounce(text), {
    initialProps: '',
  });
  rerender('pending');
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('preserves function values without invoking them', () => {
  const first = vi.fn();
  const next = vi.fn();
  const { result, rerender } = renderHook((fn: () => void) => useDebounce(fn, 50), {
    initialProps: first,
  });
  expect(result.current).toBe(first);
  rerender(next);
  advance(50);
  expect(result.current).toBe(next);
  expect(first).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
});
