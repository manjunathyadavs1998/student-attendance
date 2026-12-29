import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import type { Paginated, RecordRow, RecordsQuery } from '@/types/api';
import { attendanceKeys } from './attendanceKeys';

export function useAttendanceRecords(params: RecordsQuery) {
  return useQuery({
    queryKey: attendanceKeys.records(params),
    queryFn: ({ signal }) =>
      apiFetch<Paginated<RecordRow>>('/attendance/records', { params, signal }),
    placeholderData: keepPreviousData,
  });
}
