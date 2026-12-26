import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts';
import { ChartCard } from '@/components/common/ChartCard';
import { Button } from '@/components/ui/button';
import { ChartContainer } from '@/components/ui/chart';
import { apiFetch } from '@/lib/api-client';
import { formatPercent } from '@/lib/formatters';
import type { AttendanceFilters, ClassWisePoint } from '@/types/api';
import { attendanceKeys } from '../api/attendanceKeys';
import { attendanceChartConfig } from './chartConfig';

const threshold = 75;
const config = {
  average: { label: 'Average attendance', color: 'rgb(var(--line))' },
  below: { label: 'Below threshold', color: attendanceChartConfig.absent.color },
};

export function ClassWiseChart({ filters }: { filters: AttendanceFilters }) {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: attendanceKeys.classWise(filters),
    queryFn: ({ signal }) =>
      apiFetch<ClassWisePoint[]>('/attendance/class-wise', { params: filters, signal }),
  });

  // Keep the chart data stable when only the query's fetch status changes.
  const bars = useMemo(
    () =>
      data?.map(({ grade, avgPct }) => ({
        grade,
        avgPct,
        label: formatPercent(avgPct).replace('.0%', '%'),
        fill: avgPct < threshold ? 'var(--color-below)' : 'var(--color-average)',
      })),
    [data],
  );

  return (
    <ChartCard title="Class-wise Attendance" subtitle="Average attendance percentage">
      {isPending && (
        <p role="status" className="text-sm text-t2">
          Loading class averages…
        </p>
      )}
      {isError && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-t2">
          {data
            ? 'Could not refresh class averages. Showing previous data.'
            : 'Could not load class averages.'}
          <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
            Retry class averages
          </Button>
        </div>
      )}
      {bars?.length === 0 && <p className="text-sm text-t2">No classes match these filters.</p>}
      {bars && bars.length > 0 && (
        <div className="overflow-x-auto">
          <ChartContainer
            config={config}
            className="h-48 w-full aspect-auto"
            style={{ minWidth: 44 + bars.length * 46 }}
            role="img"
            aria-label={bars
              .map(
                ({ grade, label, avgPct }) =>
                  `Class ${grade}: ${label}${avgPct < threshold ? ` (below ${threshold}%)` : ''}`,
              )
              .join(', ')}
          >
            <BarChart
              data={bars}
              accessibilityLayer={false}
              margin={{ top: 22, right: 2, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis dataKey="grade" interval={0} axisLine={false} tickLine={false} />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                width={42}
                tickFormatter={(value) => `${value}%`}
                axisLine={false}
                tickLine={false}
              />
              <Bar dataKey="avgPct" maxBarSize={42} radius={[6, 6, 0, 0]} isAnimationActive={false}>
                <LabelList
                  dataKey="label"
                  position="top"
                  fill="rgb(var(--t1))"
                  className="font-medium tabular-nums"
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        </div>
      )}
    </ChartCard>
  );
}
