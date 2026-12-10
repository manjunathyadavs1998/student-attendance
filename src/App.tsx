import { Route, Routes } from 'react-router';
import { Button } from '@/components/ui/button';

/** Temporary home page: the brand name + Button preview (replaced by the dashboard in Phase 4+). */
function HomePage() {
  return (
    <main className="space-y-6 p-8">
      <h1 className="text-3xl font-bold tracking-tight">Attendly</h1>

      {/* Temporary preview of the Button variants (removed when the app shell lands) */}
      <div className="flex flex-wrap items-center gap-3">
        <Button>Apply filters</Button>
        <Button variant="outline">Reset filters</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="destructive">Delete</Button>
        <Button disabled>Disabled</Button>
      </div>
    </main>
  );
}

/**
 * Root component: the route table. <Routes> renders the <Route> whose `path` matches the
 * current URL. More routes arrive in 11b; the app shell layout wraps them in PR 12.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
