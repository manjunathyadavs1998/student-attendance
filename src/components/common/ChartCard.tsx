import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export function ChartCard({ title, subtitle, children, className }: ChartCardProps) {
  const titleId = useId();
  const subtitleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      aria-describedby={subtitle ? subtitleId : undefined}
      className={cn(
        'flex min-w-0 flex-col gap-5 rounded-2xl bg-surface p-4 shadow-card sm:p-6',
        className,
      )}
    >
      <header className="space-y-1">
        <h2 id={titleId} className="text-lg font-semibold leading-tight text-t1">
          {title}
        </h2>
        {subtitle && (
          <p id={subtitleId} className="text-sm text-t3">
            {subtitle}
          </p>
        )}
      </header>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}
