import { Bar, BarChart } from 'recharts';
import type { AttendanceStatus } from '@/types/attendance';

const colours = {
  total: 'text-brand',
  present: 'text-present',
  absent: 'text-absent',
  late: 'text-late',
};

interface SparklineProps {
  /** Daily counts in chronological order, as returned by the summary endpoint. */
  values: readonly number[];
  variant: 'total' | AttendanceStatus;
}

export function Sparkline({ values, variant }: SparklineProps) {
  if (!values.length) return null;

  // Keep the latest eight school days legible in the card's 88px chart area.
  const recent = values.slice(-8);
  const data = recent.map((count, index) => ({
    count,
    fillOpacity: index === recent.length - 1 ? 0.85 : 0.4,
  }));

  return (
    <div
      role="img"
      aria-label={`Daily ${variant} counts, oldest to newest: ${recent.join(', ')}`}
      className={colours[variant]}
    >
      <BarChart
        width={88}
        height={32}
        data={data}
        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        accessibilityLayer={false}
      >
        <Bar
          dataKey="count"
          fill="currentColor"
          maxBarSize={7}
          radius={[2, 2, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </div>
  );
}
