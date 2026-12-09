import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

// The <div id="root"> in index.html is where React takes over the page.
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

// createRoot = React 18+ concurrent root. StrictMode double-invokes renders and
// effects in development only, to surface impure code and missing effect cleanups.
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
