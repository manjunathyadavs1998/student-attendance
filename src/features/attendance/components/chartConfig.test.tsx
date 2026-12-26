import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Bar, BarChart } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { attendanceChartConfig } from './chartConfig';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('scopes attendance colours to each chart and preserves caller styles', () => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(200);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );

  render(
    <>
      <ChartContainer
        role="group"
        aria-label="Attendance"
        config={attendanceChartConfig}
        style={{ height: 200 }}
      >
        <BarChart data={[{ present: 10 }]}>
          <Bar dataKey="present" fill="var(--color-present)" isAnimationActive={false} />
        </BarChart>
      </ChartContainer>
      <ChartContainer
        role="group"
        aria-label="Other"
        config={{ present: { label: 'Other', color: 'rgb(var(--brand))' } }}
      >
        <BarChart />
      </ChartContainer>
    </>,
  );

  const attendance = screen.getByRole('group', { name: 'Attendance' });
  expect(attendance.style.height).toBe('200px');
  expect(attendance.querySelector('svg path[fill="var(--color-present)"]')).toBeInTheDocument();
  for (const key of ['present', 'absent', 'late']) {
    expect(attendance.style.getPropertyValue(`--color-${key}`)).toBe(`rgb(var(--${key}))`);
  }
  const other = screen.getByRole('group', { name: 'Other' });
  expect(other.style.getPropertyValue('--color-present')).toBe('rgb(var(--brand))');
  expect(other.style.getPropertyValue('--color-late')).toBe('');
});
