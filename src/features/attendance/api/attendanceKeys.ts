import type { AttendanceFilters, RecordsQuery } from '@/types/api';

export const attendanceKeys = {
  all: ['attendance'] as const,
  breakdown: (filters: AttendanceFilters) => [...attendanceKeys.all, 'breakdown', filters] as const,
  classWise: (filters: AttendanceFilters) =>
    [...attendanceKeys.all, 'class-wise', filters] as const,
  records: (params: RecordsQuery) => [...attendanceKeys.all, 'records', params] as const,
  trend: (filters: AttendanceFilters) => [...attendanceKeys.all, 'trend', filters] as const,
  summary: (filters: AttendanceFilters) => [...attendanceKeys.all, 'summary', filters] as const,
};
