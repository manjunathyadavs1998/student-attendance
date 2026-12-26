import type { AttendanceFilters } from '@/types/api';

export const attendanceKeys = {
  all: ['attendance'] as const,
  summary: (filters: AttendanceFilters) => [...attendanceKeys.all, 'summary', filters] as const,
};
