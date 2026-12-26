import type { ComponentProps, ReactNode } from 'react';
import { ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

export { Legend as ChartLegend, Tooltip as ChartTooltip } from 'recharts';

export type ChartConfig = Record<string, { label: ReactNode; color: string }>;

type ChartContainerProps = ComponentProps<'div'> & {
  config: ChartConfig;
  children: ComponentProps<typeof ResponsiveContainer>['children'];
};

// Adapted from shadcn/ui chart. The tokens handle theme changes, so each
// container can scope its series colours without injecting a stylesheet.
export function ChartContainer({
  config,
  className,
  children,
  style,
  ...props
}: ChartContainerProps) {
  const colors = Object.fromEntries(
    Object.entries(config).map(([key, series]) => [`--color-${key}`, series.color]),
  );

  return (
    <div
      {...props}
      className={cn(
        'flex aspect-video min-w-0 justify-center text-xs',
        '[&_.recharts-cartesian-axis-tick_text]:fill-t3 [&_.recharts-cartesian-grid_line]:stroke-line',
        '[&_.recharts-curve.recharts-tooltip-cursor]:stroke-line',
        className,
      )}
      style={{ ...colors, ...style }}
    >
      <ResponsiveContainer>{children}</ResponsiveContainer>
    </div>
  );
}
