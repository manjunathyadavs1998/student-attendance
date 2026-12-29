import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/formatters';

interface Props {
  page: number;
  pageSize: number;
  total: number;
  busy: boolean;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
}

export function RecordsPagination({ page, pageSize, total, busy, onPage, onSize }: Props) {
  const start = (page - 1) * pageSize;
  return (
    <nav
      aria-label="Record pages"
      className="mt-4 flex flex-wrap items-center gap-2 text-sm text-t2"
    >
      <span className="mr-auto tabular-nums" aria-live="polite">
        {total > start
          ? `${formatNumber(start + 1)}–${formatNumber(Math.min(start + pageSize, total))} of ${formatNumber(total)}`
          : 'No records on this page'}
      </span>
      <label>
        Rows{' '}
        <select
          className="rounded-sm border border-line bg-surface p-2"
          value={pageSize}
          disabled={busy}
          onChange={(event) => onSize(Number(event.target.value))}
        >
          {[5, 10, 25, 50].map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <Button
        size="sm"
        variant="outline"
        disabled={busy || page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={busy || start + pageSize >= total}
        onClick={() => onPage(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
