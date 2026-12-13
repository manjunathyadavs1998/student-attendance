import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NotificationBell } from './NotificationBell';

describe('NotificationBell', () => {
  it('has no dot and a plain label when nothing is unread', () => {
    render(<NotificationBell />);

    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    expect(screen.queryByTestId('unread-dot')).not.toBeInTheDocument();
  });

  it('shows the dot and announces the count when there are unread notifications', () => {
    render(<NotificationBell unreadCount={3} />);

    expect(screen.getByRole('button', { name: 'Notifications, 3 unread' })).toBeInTheDocument();
    expect(screen.getByTestId('unread-dot')).toBeInTheDocument();
  });

  it('hides the dot from assistive technology (the label already says it)', () => {
    render(<NotificationBell unreadCount={1} />);

    expect(screen.getByTestId('unread-dot')).toHaveAttribute('aria-hidden', 'true');
  });

  it('overrides Button’s default 16px icon size with 20px (tailwind-merge)', () => {
    render(<NotificationBell />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('[&_svg]:size-5');
    expect(button).not.toHaveClass('[&_svg]:size-4');
  });
});
