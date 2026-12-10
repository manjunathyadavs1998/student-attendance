import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';
// Imported once at the entry point; Vite injects it (HMR in dev, a hashed .css file in build).
import '@/styles/index.css';

// The <div id="root"> in index.html is where React takes over the page.
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

// createRoot = React 18+ concurrent root. StrictMode double-invokes renders and
// effects in development only, to surface impure code and missing effect cleanups.
createRoot(rootElement).render(
  <StrictMode>
    {/* BrowserRouter = history-API routing (real URLs like /students, no #). It provides the
        routing context that <Routes>, <Link> and the navigation hooks read from. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
