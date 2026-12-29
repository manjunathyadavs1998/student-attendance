import { StudentAvatar } from '@/components/common/StudentAvatar';
import { formatPercent } from '@/lib/formatters';
import type { AtRiskStudent } from '@/types/api';

export function AtRiskItem({ entry }: { entry: AtRiskStudent }) {
  const { student, classLabel, pct } = entry;
  return (
    <li className="flex items-center gap-3 py-3">
      <StudentAvatar student={student} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
          <span className="break-words font-medium">
            {student.name} <span className="font-normal text-t2">· {classLabel}</span>
          </span>
          <span className="font-semibold tabular-nums">{formatPercent(pct)}</span>
        </div>
        <div
          role="meter"
          aria-label={student.name + ' attendance'}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={formatPercent(pct)}
          className="mt-2 h-2 overflow-hidden rounded-full bg-line"
        >
          <div style={{ width: pct + '%' }} className="h-full rounded-full bg-absent" />
        </div>
      </div>
    </li>
  );
}
