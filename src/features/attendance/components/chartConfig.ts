import type { ChartConfig } from '@/components/ui/chart';

export const attendanceChartConfig = {
  present: { label: 'Present', color: 'rgb(var(--present))' },
  absent: { label: 'Absent', color: 'rgb(var(--absent))' },
  late: { label: 'Late', color: 'rgb(var(--late))' },
} satisfies ChartConfig;
