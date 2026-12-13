import { Link } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';

/** Shown for any URL no other route matches (the "*" route in App.tsx). */
export function NotFoundPage() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-6 p-8 text-center">
      <PageHeader
        title="Page not found"
        description="We couldn't find the page you're looking for."
        className="flex-col items-center text-center"
      />
      {/* asChild renders the Button's styles on the <Link>, so it's a real link, not a button */}
      <Button asChild>
        <Link to="/">Back to dashboard</Link>
      </Button>
    </main>
  );
}
