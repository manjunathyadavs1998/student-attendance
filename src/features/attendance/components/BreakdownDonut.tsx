import { useQuery } from '@tanstack/react-query';
import { Pie, PieChart } from 'recharts';
import { ChartCard } from '@/components/common/ChartCard';
import { Button } from '@/components/ui/button';
import { ChartContainer } from '@/components/ui/chart';
import { apiFetch } from '@/lib/api-client';
import { formatNumber, formatPercent } from '@/lib/formatters';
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
          <div className="flex flex-wrap items-center gap-4">
            <StatusRing slices={data} />
            <ul
              aria-label="Attendance by status"
              className="min-w-0 grow basis-48 divide-y divide-line text-sm text-t1"
            >
              {data.map(({ status, count, pct }) => (
                <li
                  key={status}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-sm"
                      style={{ backgroundColor: attendanceChartConfig[status].color }}
                    />
                    {attendanceChartConfig[status].label}
                  </span>
                  <span className="tabular-nums">
                    {formatPercent(pct)} ({formatNumber(count)})
                  </span>
                </li>
              ))}
            </ul>
          </div>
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
      className="relative mx-auto aspect-square min-w-0 max-w-48 grow basis-40"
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
