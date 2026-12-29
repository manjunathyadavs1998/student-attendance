import { Download } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import type { RecordRow } from '@/types/api';
import { recordsCsv } from '../recordsCsv';

export function ExportRecords({
  rows,
  disabled,
  page,
}: {
  rows: RecordRow[];
  disabled: boolean;
  page: number;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  function download() {
    if (!link.current) return;
    const url = URL.createObjectURL(
      new Blob(['\uFEFF', recordsCsv(rows)], { type: 'text/csv;charset=utf-8' }),
    );
    link.current.href = url;
    link.current.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <Button
        variant="outline"
        aria-label="Export current page as CSV"
        title="Export current page as CSV"
        disabled={disabled || !rows.length}
        onClick={download}
      >
        <Download className="size-4" aria-hidden="true" />
        CSV
      </Button>
      <a ref={link} hidden download={`attendance-page-${page}.csv`} />
    </>
  );
}
