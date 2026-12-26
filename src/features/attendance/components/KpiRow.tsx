import { Clock, UserCheck, Users, UserX } from 'lucide-react';
import { Sparkline } from '@/components/common/Sparkline';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber, formatPercent } from '@/lib/formatters';
import type { AttendanceFilters, AttendanceSummary } from '@/types/api';
import { useAttendanceSummary } from '../api/useAttendanceSummary';

const metrics = [
  { key: 'total', title: 'Total records', icon: Users },
  { key: 'present', title: 'Present', icon: UserCheck },
  { key: 'absent', title: 'Absent', icon: UserX },
  { key: 'late', title: 'Late', icon: Clock },
] as const;

const grid = 'grid grid-cols-1 gap-4 md:grid-cols-2 min-[1400px]:grid-cols-4';

function KpiSkeletons() {
  return (
    <div role="status" className={grid}>
      <span className="sr-only">Loading attendance summary…</span>
      {metrics.map(({ key }) => (
        <div
          key={key}
          aria-hidden="true"
          className="flex min-h-[124px] items-center gap-4 rounded-2xl bg-surface p-5 shadow-card motion-reduce:[&_*]:animate-none"
        >
          <Skeleton className="size-14 shrink-0 rounded-2xl bg-surface-2" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-full max-w-24 bg-line" />
            <Skeleton className="h-7 w-2/3 max-w-16 bg-line" />
            <Skeleton className="h-3 w-full max-w-20 bg-line" />
          </div>
          <Skeleton className="h-8 w-20 self-end bg-surface-2" />
        </div>
      ))}
    </div>
  );
}

export function KpiRow({ filters }: { filters: AttendanceFilters }) {
  const { data, isPending, isError, isFetching, refetch } = useAttendanceSummary(filters);
  if (isPending) return <KpiSkeletons />;

  return (
    <>
      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-5 shadow-card"
        >
          <p className="text-sm text-t1">
            {data
              ? 'Could not refresh attendance. Showing the last available summary.'
              : 'Could not load the attendance summary.'}
          </p>
          <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
            {isFetching ? 'Retrying…' : 'Retry'}
          </Button>
        </div>
      )}
      {data && <KpiCards data={data} />}
    </>
  );
}

function KpiCards({ data }: { data: AttendanceSummary }) {
  const classCount = `${formatNumber(data.classes)} ${data.classes === 1 ? 'class' : 'classes'}`;

  return (
    <section aria-label="Attendance summary" className={grid}>
      {metrics.map(({ key, title, icon }) => {
        const count = data[key];
        const percent = data.total ? (count / data.total) * 100 : 0;

        return (
          <StatCard
            key={key}
            icon={icon}
            variant={key}
            title={title}
            value={formatNumber(count)}
            caption={key === 'total' ? classCount : `${formatPercent(percent)} ${key}`}
            className="flex-wrap"
          >
            <Sparkline variant={key} values={data.spark[key]} />
          </StatCard>
        );
      })}
    </section>
  );
}
