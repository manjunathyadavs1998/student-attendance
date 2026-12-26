import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { AttendanceFilters, AttendanceSummary } from '@/types/api';
import { attendanceKeys } from './attendanceKeys';

export function useAttendanceSummary(filters: AttendanceFilters) {
  return useQuery({
    queryKey: attendanceKeys.summary(filters),
    queryFn: ({ signal }) =>
      apiFetch<AttendanceSummary>('/attendance/summary', { params: filters, signal }),
  });
}
