import { Button } from '@/components/ui/button';

/**
 * Root component. For now it renders the brand name and a temporary Button preview;
 * later PRs replace this with the router and the app shell (sidebar + header + pages).
 */
export default function App() {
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
