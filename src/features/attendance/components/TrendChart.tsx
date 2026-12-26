import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartCard } from '@/components/common/ChartCard';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { apiFetch } from '@/lib/api-client';
import { formatPercent } from '@/lib/formatters';
import type { AttendanceFilters, TrendPoint } from '@/types/api';
import { attendanceKeys } from '../api/attendanceKeys';
import { attendanceChartConfig } from './chartConfig';

const series = ['present', 'absent'] as const;

export function TrendChart({ filters }: { filters: AttendanceFilters }) {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: attendanceKeys.trend(filters),
    queryFn: ({ signal }) =>
      apiFetch<TrendPoint[]>('/attendance/trend', { params: filters, signal }),
    select: (days) => days.slice(-7),
  });
  const count = data?.length ?? 0;
  const subtitle = count === 1 ? '1 school day' : `Last ${count} school days`;

  return (
    <ChartCard title="Attendance Trend" subtitle={count ? subtitle : undefined}>
      {isPending && (
        <p role="status" className="text-sm text-t2">
          Loading attendance trend…
        </p>
      )}
      {isError && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-t2">
          {data
            ? 'Could not refresh the trend. Showing previous data.'
            : 'Could not load the trend.'}
          <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
            Retry trend
          </Button>
        </div>
      )}
      {data &&
        (data.length ? (
          <TrendLines days={data} />
        ) : (
          <p className="text-sm text-t2">No attendance data for these filters.</p>
        ))}
    </ChartCard>
  );
}

function TrendTooltip({ day }: { day: TrendPoint }) {
  return (
    <div
      role="tooltip"
      aria-live="polite"
      className="space-y-1 rounded-lg border border-line bg-surface p-2 text-xs text-t1 shadow-card"
    >
      <time dateTime={day.date} className="block font-semibold">
        {format(parseISO(day.date), 'MMM dd, yyyy')}
      </time>
      <dl className="space-y-1">
        {series.map((key) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: attendanceChartConfig[key].color }}
              />
              {attendanceChartConfig[key].label}
            </dt>
            <dd className="font-medium tabular-nums">
              {formatPercent(day[`${key}Pct`]).replace('.0%', '%')}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function TrendLines({ days }: { days: TrendPoint[] }) {
  return (
    <>
      <ChartContainer config={attendanceChartConfig} className="h-44 w-full aspect-auto">
        <LineChart data={days} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <ChartTooltip
            isAnimationActive={false}
            content={({ active, label }) => {
              const day = active && days.find((point) => point.date === label);
              return day ? <TrendTooltip day={day} /> : null;
            }}
          />
          <XAxis
            dataKey="date"
            tickFormatter={(date) => format(parseISO(date), 'MMM dd')}
            axisLine={false}
            tickLine={false}
            padding={{ left: 12, right: 12 }}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            width={42}
            tickFormatter={(value) => `${value}%`}
            axisLine={false}
            tickLine={false}
          />
          {series.map((key) => (
            <Line
              key={key}
              dataKey={`${key}Pct`}
              name={attendanceChartConfig[key].label}
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              isAnimationActive={false}
              dot={{
                r: 4,
                fill: `var(--color-${key})`,
                stroke: 'rgb(var(--surface))',
                strokeWidth: 1,
              }}
            />
          ))}
        </LineChart>
      </ChartContainer>
      <div className="flex justify-center gap-6 text-xs text-t1">
        {series.map((key) => (
          <span key={key} className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: attendanceChartConfig[key].color }}
            />
            {attendanceChartConfig[key].label} %
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Daily attendance percentages</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Present</th>
            <th>Absent</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row">{day.date}</th>
              <td>{formatPercent(day.presentPct)}</td>
              <td>{formatPercent(day.absentPct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
