const numberFormatter = new Intl.NumberFormat('en-US');
const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Attendance percentages use a 0–100 scale. Intl expects a ratio instead. */
export function formatPercent(percent: number): string {
  return percentFormatter.format(percent / 100);
}
