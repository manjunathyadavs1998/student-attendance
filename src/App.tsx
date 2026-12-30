import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';

const StudentsPage = lazy(() => import('@/pages/StudentsPage'));
const AttendancePage = lazy(() => import('@/pages/AttendancePage'));
const ClassesPage = lazy(() => import('@/pages/ClassesPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage'));
const HomePage = lazy(() => import('@/pages/HomePage'));
const PlaceholderPage = lazy(() =>
  import('@/pages/PlaceholderPage').then((module) => ({ default: module.PlaceholderPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);

const PLACEHOLDER_ROUTES = [{ path: 'settings', title: 'Settings' }] as const;

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="students" element={<StudentsPage />} />
        {/* Routes can be generated from data: `key` is required on list items, as in any .map() */}
        {PLACEHOLDER_ROUTES.map(({ path, title }) => (
          <Route key={path} path={path} element={<PlaceholderPage title={title} />} />
        ))}
        {/* "*" matches any path no other route did; React Router ranks it last */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
