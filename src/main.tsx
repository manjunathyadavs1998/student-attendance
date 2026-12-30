import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { QueryProvider } from '@/app/QueryProvider';
import { store } from '@/app/store';
import App from './App.tsx';
// Imported once at the entry point; Vite injects it (HMR in dev, a hashed .css file in build).
import '@/styles/index.css';

// The <div id="root"> in index.html is where React takes over the page.
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <QueryProvider>
        {/* BrowserRouter provides the routing context for Routes, Link and navigation hooks. */}
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryProvider>
    </Provider>
  </StrictMode>,
);
