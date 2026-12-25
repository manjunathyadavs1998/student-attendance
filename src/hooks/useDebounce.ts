import { useEffect, useState } from 'react';

/** Return the initial value immediately, then wait for a quiet period before updating. */
export function useDebounce<T>(value: T, delayMs = 300): T {
  // Wrap the value so React can store functions without calling them.
  const [debounced, setDebounced] = useState(() => value);

  useEffect(() => {
    if (Object.is(value, debounced)) return;

    const timer = setTimeout(() => setDebounced(() => value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs, debounced]);

  return debounced;
}
