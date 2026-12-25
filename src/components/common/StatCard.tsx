import { useId, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconTile = cva('grid size-14 shrink-0 place-items-center rounded-2xl', {
  variants: {
    variant: {
      total: 'bg-surface-2 text-t1',
      present: 'bg-present/10 text-present-strong',
      absent: 'bg-absent/10 text-absent-strong',
      late: 'bg-late/10 text-late-strong',
    },
  },
  defaultVariants: { variant: 'total' },
});

interface StatCardProps extends VariantProps<typeof iconTile> {
  icon: LucideIcon;
  title: string;
  value: number | string;
  caption: string;
  /** Optional supporting visual, such as a sparkline. */
  children?: ReactNode;
  className?: string;
}

export function StatCard({
  icon: Icon,
  title,
  value,
  caption,
  variant,
  children,
  className,
}: StatCardProps) {
  const titleId = useId();

  return (
    <article
      aria-labelledby={titleId}
      className={cn('flex items-center gap-4 rounded-2xl bg-surface p-5 shadow-card', className)}
    >
      <div className={iconTile({ variant })}>
        <Icon aria-hidden="true" className="size-7" />
      </div>
      <div className="min-w-0 space-y-1">
        <h2 id={titleId} className="text-sm font-semibold text-t1">
          {title}
        </h2>
        <p className="text-3xl font-bold tracking-tight text-t1 tabular-nums">{value}</p>
        <p className="text-[13px] text-t2 tabular-nums">{caption}</p>
      </div>
      {children && <div className="ml-auto self-end">{children}</div>}
    </article>
  );
}
