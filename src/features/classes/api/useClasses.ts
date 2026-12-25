import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { ClassRoom } from '@/types/attendance';

export const classKeys = {
  all: ['classes'] as const,
  list: () => [...classKeys.all, 'list'] as const,
};

export function useClasses() {
  return useQuery({
    queryKey: classKeys.list(),
    queryFn: ({ signal }) => apiFetch<ClassRoom[]>('/classes', { signal }),
  });
}
