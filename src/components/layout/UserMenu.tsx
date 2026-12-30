import { ChevronDown, Settings, FileText } from 'lucide-react';
import { Link } from 'react-router';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface UserMenuProps {
  name: string;
  role: string;
}

/** First letters of the first two words: "Admin User" -> "AU". Shown while there's no photo. */
function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

/**
 * Avatar + name + role that opens a dropdown. The menu's open state lives inside Radix
 * (uncontrolled), because nothing else on the page needs to know whether it's open.
 */
export function UserMenu({ name, role }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${name} account menu`}
          className="flex items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="h-11 w-11">
            {/* No <AvatarImage> yet: add one with the real user's photo URL later */}
            <AvatarFallback className="bg-brand/10 font-medium text-brand-strong">
              {getInitials(name)}
            </AvatarFallback>
          </Avatar>
          {/* Hidden on small screens so the bell and avatar still fit */}
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-medium text-t1">{name}</span>
            <span className="text-xs text-t2">{role}</span>
          </span>
          <ChevronDown className="size-4 text-t2" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>
          {name} · {role}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings className="mr-2 size-4" aria-hidden="true" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/reports">
            <FileText className="mr-2 size-4" aria-hidden="true" />
            Reports
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
