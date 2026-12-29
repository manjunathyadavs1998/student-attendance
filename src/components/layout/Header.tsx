import { GraduationCap, Moon, Sun } from 'lucide-react';
import { useLayoutEffect } from 'react';
import { useUiStore } from '@/features/ui/ui.store';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { NotificationBell } from './NotificationBell';
import { NavigationSheet } from './NavigationSheet';
import { UserMenu } from './UserMenu';

interface HeaderProps {
  /** Lets the parent decide placement (AppShell passes the grid span), as with shadcn components */
  className?: string;
  mobile?: boolean;
}

/** Top bar. Left: the brand. Right: notifications and the user menu. */
export function Header({ className, mobile }: HeaderProps) {
  const dark = useUiStore((state) => state.dark);
  const toggle = useUiStore((state) => state.toggleDark);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  return (
    <header
      className={cn(
        'flex h-20 items-center justify-between rounded-2xl bg-surface px-2 shadow-card md:px-6',
        className,
      )}
    >
      {/* The whole brand is one link back to the dashboard. The aria-label says where it goes
          and still contains the visible word "Attendly" (WCAG "label in name"). */}
      {mobile && <NavigationSheet />}
      <Link
        to="/"
        aria-label="Attendly home"
        className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="hidden h-12 w-12 items-center justify-center rounded-xl bg-brand text-surface sm:flex">
          {/* decorative: the text next to it already says what this is */}
          <GraduationCap className="size-6" aria-hidden="true" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-xl font-bold text-t1">Attendly</span>
          <span className="hidden text-sm text-t2 md:block">Student Attendance System</span>
        </span>
      </Link>

      <div className="flex items-center gap-1 md:gap-4">
        {/* Temporary: 1 mirrors the dot in the mockup. Real count comes with the API (Phase 2+). */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Dark theme"
          aria-pressed={dark}
          onClick={toggle}
        >
          {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </Button>
        <NotificationBell unreadCount={1} />
        {/* Thin divider between the bell and the user, as in the mockup */}
        <div className="hidden h-8 w-px bg-line md:block" aria-hidden="true" />
        {/* Temporary: hardcoded until there's a signed-in user */}
        <UserMenu name="Admin" role="School Administrator" />
      </div>
    </header>
  );
}
