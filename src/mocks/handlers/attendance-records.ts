import { http, HttpResponse } from 'msw';
import { mockSchool } from './classes-students';
import { records, atRisk } from '../../data/records';
export const attendanceRecordHandlers = [
  http.get('/api/attendance/records', ({ request }) =>
    HttpResponse.json(records(mockSchool(), new URL(request.url).searchParams)),
  ),
  http.get('/api/students/at-risk', ({ request }) =>
    HttpResponse.json(atRisk(mockSchool(), new URL(request.url).searchParams)),
  ),
];
