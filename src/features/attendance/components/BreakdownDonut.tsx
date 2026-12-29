import { useQuery } from '@tanstack/react-query';
import { Pie, PieChart } from 'recharts';
import { ChartCard } from '@/components/common/ChartCard';
import { Button } from '@/components/ui/button';
import { ChartContainer } from '@/components/ui/chart';
import { apiFetch } from '@/lib/api-client';
import { formatPercent } from '@/lib/formatters';
import type { AttendanceFilters, BreakdownSlice } from '@/types/api';
import { attendanceKeys } from '../api/attendanceKeys';
import { attendanceChartConfig } from './chartConfig';

export function BreakdownDonut({ filters }: { filters: AttendanceFilters }) {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: attendanceKeys.breakdown(filters),
    queryFn: ({ signal }) =>
      apiFetch<BreakdownSlice[]>('/attendance/breakdown', { params: filters, signal }),
  });

  return (
    <ChartCard title="Attendance Breakdown" subtitle="Distribution by status">
      {isPending && (
        <p role="status" className="text-sm text-t2">
          Loading attendance breakdown…
        </p>
      )}
      {isError && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-t2">
          {data
            ? 'Could not refresh the breakdown. Showing previous data.'
            : 'Could not load the breakdown.'}
          <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
            Retry breakdown
          </Button>
        </div>
      )}
      {data &&
        (data.some(({ count }) => count > 0) ? (
          <StatusRing slices={data} />
        ) : (
          <p className="text-sm text-t2">No attendance records match these filters.</p>
        ))}
    </ChartCard>
  );
}

function StatusRing({ slices }: { slices: BreakdownSlice[] }) {
  const present = slices.find(({ status }) => status === 'present')?.pct ?? 0;
  const segments = slices.map(({ status, count }) => ({
    name: attendanceChartConfig[status].label,
    count,
    fill: `var(--color-${status})`,
  }));

  return (
    <div
      role="img"
      aria-label={slices
        .map(({ status, pct }) => `${attendanceChartConfig[status].label}: ${formatPercent(pct)}`)
        .join(', ')}
      className="relative mx-auto aspect-square w-full max-w-48"
    >
      <ChartContainer config={attendanceChartConfig} className="aspect-square">
        <PieChart accessibilityLayer={false}>
          <Pie
            data={segments}
            dataKey="count"
            innerRadius="65%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            stroke="rgb(var(--surface))"
            isAnimationActive={false}
          />
        </PieChart>
      </ChartContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-t1">
        <span className="text-3xl font-bold tabular-nums">
          {formatPercent(present).replace('.0%', '%')}
        </span>
        <span className="text-sm">{attendanceChartConfig.present.label}</span>
      </div>
    </div>
  );
}
