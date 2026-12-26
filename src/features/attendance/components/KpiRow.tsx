import { Clock, UserCheck, Users, UserX } from 'lucide-react';
import { Sparkline } from '@/components/common/Sparkline';
import { StatCard } from '@/components/common/StatCard';
import type { AttendanceFilters } from '@/types/api';
import { useAttendanceSummary } from '../api/useAttendanceSummary';

const metrics = [
  { key: 'total', title: 'Total records', icon: Users },
  { key: 'present', title: 'Present', icon: UserCheck },
  { key: 'absent', title: 'Absent', icon: UserX },
  { key: 'late', title: 'Late', icon: Clock },
] as const;

export function KpiRow({ filters }: { filters: AttendanceFilters }) {
  const { data } = useAttendanceSummary(filters);
  if (!data) return null;

  const classCount = `${data.classes} ${data.classes === 1 ? 'class' : 'classes'}`;

  return (
    <section
      aria-label="Attendance summary"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 min-[1400px]:grid-cols-4"
    >
      {metrics.map(({ key, title, icon }) => {
        const count = data[key];
        const percent = data.total ? (count / data.total) * 100 : 0;

        return (
          <StatCard
            key={key}
            icon={icon}
            variant={key}
            title={title}
            value={count.toLocaleString('en-US')}
            caption={key === 'total' ? classCount : `${percent.toFixed(1)}% ${key}`}
            className="flex-wrap"
          >
            <Sparkline variant={key} values={data.spark[key]} />
          </StatCard>
        );
      })}
    </section>
  );
}
