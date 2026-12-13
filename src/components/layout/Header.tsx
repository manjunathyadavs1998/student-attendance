import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { NotificationBell } from './NotificationBell';
import { UserMenu } from './UserMenu';

interface HeaderProps {
  /** Lets the parent decide placement (AppShell passes the grid span), as with shadcn components */
  className?: string;
}

/** Top bar. Left: the brand. Right: notifications and the user menu. */
export function Header({ className }: HeaderProps) {
  return (
    <header
      className={cn(
        'flex h-20 items-center justify-between rounded-2xl bg-surface px-6 shadow-card',
        className,
      )}
    >
      {/* The whole brand is one link back to the dashboard. The aria-label says where it goes
          and still contains the visible word "Attendly" (WCAG "label in name"). */}
      <Link
        to="/"
        aria-label="Attendly home"
        className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-surface">
          {/* decorative: the text next to it already says what this is */}
          <GraduationCap className="size-6" aria-hidden="true" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-xl font-bold text-t1">Attendly</span>
          <span className="text-sm text-t2">Student Attendance System</span>
        </span>
      </Link>

      <div className="flex items-center gap-4">
        {/* Temporary: 1 mirrors the dot in the mockup. Real count comes with the API (Phase 2+). */}
        <NotificationBell unreadCount={1} />
        {/* Thin divider between the bell and the user, as in the mockup */}
        <div className="h-8 w-px bg-line" aria-hidden="true" />
        {/* Temporary: hardcoded until there's a signed-in user */}
        <UserMenu name="Admin" role="School Administrator" />
      </div>
    </header>
  );
}
