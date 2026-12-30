import { useContext } from 'react';
import { SettingsContext } from '@/app/settings';
import { ChartCard } from '@/components/common/ChartCard';
import { Button } from '@/components/ui/button';
import { useAtRiskStudents } from '../api/useAtRiskStudents';
import { AtRiskItem } from './AtRiskItem';

export function AtRiskCard() {
  const { threshold } = useContext(SettingsContext);
  const query = useAtRiskStudents(threshold);
  return (
    <ChartCard
      title="Students Requiring Attention"
      subtitle={`Below ${threshold}% attendance · All classes`}
    >
      {query.isPending && <p role="status">Loading students…</p>}
      {query.isError && (
        <div role="alert">
          Could not load students.{' '}
          <Button variant="outline" onClick={() => query.refetch()}>
            Retry students
          </Button>
        </div>
      )}
      {query.data?.length === 0 && <p role="status">No students below the threshold.</p>}
      {query.data && query.data.length > 0 && (
        <ul
          aria-label="Students below threshold"
          className="max-h-[40rem] divide-y divide-line overflow-y-auto pr-2"
        >
          {query.data.map((entry) => (
            <AtRiskItem key={entry.student.id} entry={entry} />
          ))}
        </ul>
      )}
    </ChartCard>
  );
}
