import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';
import { studentKeys } from '../api/useAtRiskStudents';
import { AtRiskCard } from './AtRiskCard';

it('shows an empty state for a class-wide list without matches', () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(studentKeys.atRisk(75), []);
  render(
    <QueryClientProvider client={client}>
      <AtRiskCard />
    </QueryClientProvider>,
  );
  expect(screen.getByText('No students below the threshold.')).toBeVisible();
  expect(screen.queryByRole('list')).toBeNull();
});
