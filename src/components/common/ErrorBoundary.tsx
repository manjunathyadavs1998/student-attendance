import type { ReactNode } from 'react';
import { ErrorBoundary as ReactErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

/** What users see instead of a blank page. `resetErrorBoundary` re-renders the children. */
function ErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="space-y-4 p-8">
      <h2 className="text-2xl font-bold text-t1">Something went wrong</h2>
      <p className="text-t2">This page hit an unexpected error. You can try again.</p>
      <Button onClick={resetErrorBoundary}>Try again</Button>
    </div>
  );
}

/**
 * Catches errors thrown while rendering anything inside it and shows a fallback instead of a
 * blank page. React has no hook for this, so it comes from `react-error-boundary`, which keeps
 * the class component inside the library and gives us a function-component API.
 *
 * It does not catch errors in event handlers, async code or effects: only render-time errors.
 */
export function ErrorBoundary({ children }: ErrorBoundaryProps) {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      // The place for side effects such as reporting to a logging service
      onError={(error, info) =>
        console.error('ErrorBoundary caught an error:', error, info.componentStack)
      }
    >
      {children}
    </ReactErrorBoundary>
  );
}
