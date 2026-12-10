import {
  CalendarCheck,
  ChartColumn,
  FileText,
  GraduationCap,
  LayoutGrid,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { NavLink } from 'react-router';
import { cn } from '@/lib/utils';

// Order and icons follow the mockup. Paths match the routes in App.tsx.
// (Tooltips come in 13b; a logout button once there is auth.)
const NAV_ITEMS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/classes', label: 'Classes', icon: GraduationCap },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/analytics', label: 'Analytics', icon: ChartColumn },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/** Icon rail: one NavLink per page; the link for the current URL gets the dark active tile. */
export function Sidebar() {
  return (
    <aside
      aria-label="Sidebar"
      className="flex flex-col items-center rounded-2xl bg-surface p-3 shadow-card"
    >
      <nav aria-label="Main">
        <ul className="flex flex-col items-center gap-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                // Without `end`, "/" would count as active on every page (every URL starts with "/")
                end={to === '/'}
                // Icon-only link: the label is its accessible name for screen readers
                aria-label={label}
                // NavLink passes { isActive } to className and sets aria-current="page" itself
                className={({ isActive }) =>
                  cn(
                    'flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    // text-surface = white, readable on the near-black active tile
                    isActive
                      ? 'bg-nav-active text-surface'
                      : 'text-t2 hover:bg-surface-2 hover:text-t1',
                  )
                }
              >
                <Icon className="size-5" />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
