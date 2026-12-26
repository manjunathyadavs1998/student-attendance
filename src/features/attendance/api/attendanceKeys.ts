import type { AttendanceFilters } from '@/types/api';

export const attendanceKeys = {
  all: ['attendance'] as const,
  classWise: (filters: AttendanceFilters) =>
    [...attendanceKeys.all, 'class-wise', filters] as const,
  trend: (filters: AttendanceFilters) => [...attendanceKeys.all, 'trend', filters] as const,
  summary: (filters: AttendanceFilters) => [...attendanceKeys.all, 'summary', filters] as const,
};
