import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryProvider } from '@/app/QueryProvider';
import App from './App.tsx';
// Imported once at the entry point; Vite injects it (HMR in dev, a hashed .css file in build).
import '@/styles/index.css';

// The <div id="root"> in index.html is where React takes over the page.
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

/**
 * Starts the mock API before React renders, so the app's first requests are already
 * intercepted. Dev only: `import.meta.env.DEV` is false in a production build, and the dynamic
 * `import()` keeps msw out of the production bundle entirely.
 */
async function enableMocking() {
  if (!import.meta.env.DEV) return;

  const { worker } = await import('./mocks/browser');
  // 'bypass' lets requests we have no handler for (Google Fonts, Vite's own) through silently
  await worker.start({ onUnhandledFrame: 'bypass' });
}

// createRoot = React 18+ concurrent root. StrictMode double-invokes renders and
// effects in development only, to surface impure code and missing effect cleanups.
void enableMocking().then(() => {
  createRoot(rootElement).render(
    <StrictMode>
      {/* BrowserRouter = history-API routing (real URLs like /students, no #). It provides the
        routing context that <Routes>, <Link> and the navigation hooks read from. */}
      <QueryProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryProvider>
    </StrictMode>,
  );
});
