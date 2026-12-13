import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  /** Optional line under the title */
  description?: string;
  /** Optional controls on the right (buttons, date picker…). Whatever you nest inside renders here. */
  children?: ReactNode;
  className?: string;
}

/** The page title row every page starts with. The one <h1> of the page lives here. */
export function PageHeader({ title, description, children, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-t1">{title}</h1>
        {description && <p className="text-sm text-t2">{description}</p>}
      </div>
      {/* `children` is empty on most pages, so only render the wrapper when something is passed */}
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  );
}
