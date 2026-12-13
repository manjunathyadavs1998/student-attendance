import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches errors thrown while rendering anything inside it and shows a fallback instead of a
 * blank page. Error boundaries can only be class components: there is no hook equivalent of
 * getDerivedStateFromError. This is the one class component the project allows.
 *
 * It does not catch errors in event handlers, async code or effects: only render-time errors.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  // Runs during render after a child throws; the returned object becomes the new state.
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  // Runs after the fallback is committed: the place for side effects such as logging.
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info.componentStack);
  }

  private reset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div role="alert" className="space-y-4 p-8">
        <h2 className="text-2xl font-bold text-t1">Something went wrong</h2>
        <p className="text-t2">This page hit an unexpected error. You can try again.</p>
        <Button onClick={this.reset}>Try again</Button>
      </div>
    );
  }
}
