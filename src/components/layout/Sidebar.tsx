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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

// Order and icons follow the mockup. Paths match the routes in App.tsx.
// (A logout button comes once there is auth.)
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
export function Sidebar({ onNavigate }: { onNavigate?: () => void } = {}) {
  if (onNavigate)
    return (
      <nav aria-label="Main">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-md px-4 py-3 text-t2 hover:bg-surface-2 aria-[current=page]:bg-nav-active aria-[current=page]:text-surface"
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  return (
    <aside
      aria-label="Sidebar"
      className="flex flex-col items-center overflow-y-auto rounded-2xl bg-surface p-3 shadow-card"
    >
      {/* One provider shares the hover-delay settings between tooltips. When tooltips are used
          outside the sidebar, move it up to the app root (main.tsx). */}
      <TooltipProvider delayDuration={400}>
        <nav aria-label="Main">
          <ul className="flex flex-col items-center gap-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Tooltip>
                  {/* asChild: the trigger IS the NavLink (no extra wrapper element), so Radix
                      adds its hover/focus handling to the existing <a> */}
                  <TooltipTrigger asChild>
                    <NavLink
                      to={to}
                      // Without `end`, "/" would count as active on every page
                      end={to === '/'}
                      // Icon-only link: the label is its accessible name for screen readers
                      aria-label={label}
                      // A plain string, NOT a function: <TooltipTrigger asChild> merges classNames
                      // as strings and would turn NavLink's `({ isActive }) => …` into text.
                      // NavLink sets aria-current="page" on the active link, so style on that.
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        'text-t2 hover:bg-surface-2 hover:text-t1',
                        // active tile: near-black with a white icon (text-surface = our white token)
                        'aria-[current=page]:bg-nav-active aria-[current=page]:text-surface',
                      )}
                    >
                      <Icon className="size-5" />
                    </NavLink>
                  </TooltipTrigger>
                  {/* Opens to the right of the rail; className overrides shadcn's default coral
                      background with the same near-black as the active tile (cn merges them) */}
                  <TooltipContent
                    side="right"
                    sideOffset={12}
                    className="bg-nav-active text-surface"
                  >
                    {label}
                  </TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>
        </nav>
      </TooltipProvider>
    </aside>
  );
}
