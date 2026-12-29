import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { AtRiskStudent } from '@/types/api';

export const studentKeys = {
  all: ['students'] as const,
  atRisk: (threshold: number) => [...studentKeys.all, 'at-risk', threshold] as const,
};

export function useAtRiskStudents(threshold = 75) {
  return useQuery({
    queryKey: studentKeys.atRisk(threshold),
    queryFn: ({ signal }) =>
      apiFetch<AtRiskStudent[]>('/students/at-risk', { params: { threshold }, signal }),
  });
}
