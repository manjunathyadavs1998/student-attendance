import { cn } from '@/lib/utils';
import type { AttendanceStatus } from '@/types/attendance';

const badges = {
  present: { label: 'Present', color: 'bg-present/[0.12] text-present-strong' },
  absent: { label: 'Absent', color: 'bg-absent/[0.12] text-absent-strong' },
  late: { label: 'Late', color: 'bg-late/[0.12] text-late-strong' },
} satisfies Record<AttendanceStatus, { label: string; color: string }>;

export function StatusBadge({
  status,
  className,
}: {
  status: AttendanceStatus;
  className?: string;
}) {
  const { label, color } = badges[status];
  return (
    <span
      className={cn(
        'inline-flex min-w-20 justify-center rounded-full px-3 py-1 text-sm font-medium',
        color,
        className,
      )}
    >
      {label}
    </span>
  );
}
