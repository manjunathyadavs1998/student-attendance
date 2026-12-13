import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NotificationBellProps {
  /** How many notifications are unread. 0 (the default) hides the dot. */
  unreadCount?: number;
}

/** Bell icon button with a coral dot when something is unread. The list itself comes later. */
export function NotificationBell({ unreadCount = 0 }: NotificationBellProps) {
  const hasUnread = unreadCount > 0;

  return (
    <Button
      variant="ghost"
      size="icon"
      // An icon-only button has no text, so the label is its accessible name. It also
      // tells screen reader users about the unread state the dot only shows visually.
      aria-label={hasUnread ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      // `relative` makes this the anchor for the absolutely-positioned dot.
      // [&_svg]:size-5 overrides Button's default 16px icons (merged by tailwind-merge).
      className="relative [&_svg]:size-5"
    >
      <Bell />
      {hasUnread && (
        <span
          data-testid="unread-dot"
          // decorative: the unread count is already in the button's aria-label
          aria-hidden="true"
          className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand ring-2 ring-surface"
        />
      )}
    </Button>
  );
}
