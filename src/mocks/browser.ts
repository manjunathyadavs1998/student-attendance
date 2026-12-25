import { setupWorker } from 'msw/browser';
import { attendanceRecordHandlers } from './handlers/attendance-records';
import { attendanceStatsHandlers } from './handlers/attendance-stats';
import { classStudentHandlers } from './handlers/classes-students';

/**
 * The Mock Service Worker for the browser. It registers /mockServiceWorker.js (from public/),
 * which intercepts the page's fetch calls and answers them with our handlers instead of the
 * network, so the app talks to what looks like a real backend.
 */
export const worker = setupWorker(
  ...classStudentHandlers,
  ...attendanceStatsHandlers,
  ...attendanceRecordHandlers,
);
