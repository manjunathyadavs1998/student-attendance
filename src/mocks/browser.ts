import { setupWorker } from 'msw/browser';

/**
 * The Mock Service Worker for the browser. It registers /mockServiceWorker.js (from public/),
 * which intercepts the page's fetch calls and answers them with our handlers instead of the
 * network, so the app talks to what looks like a real backend.
 *
 * No handlers yet: they are passed in here as `setupWorker(...handlers)` from items 24-26.
 */
export const worker = setupWorker();
