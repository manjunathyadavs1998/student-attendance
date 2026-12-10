// Adds DOM matchers to expect(): toBeInTheDocument(), toHaveTextContent(), toBeDisabled()…
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// React Testing Library only auto-cleans when test globals are on. We keep globals off,
// so unmount rendered components after each test ourselves; otherwise DOM leaks between tests.
afterEach(() => {
  cleanup();
});
