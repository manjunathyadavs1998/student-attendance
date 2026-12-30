import { SettingsContext, usePreferences } from '@/app/settings';
import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';

const StudentsPage = lazy(() => import('@/pages/StudentsPage'));
const AttendancePage = lazy(() => import('@/pages/AttendancePage'));
const ClassesPage = lazy(() => import('@/pages/ClassesPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const HomePage = lazy(() => import('@/pages/HomePage'));
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);

export default function App() {
  const settings = usePreferences();
  return (
    <SettingsContext.Provider value={settings}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="students" element={<StudentsPage />} />

          {/* "*" matches any path no other route did; React Router ranks it last */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </SettingsContext.Provider>
  );
}
