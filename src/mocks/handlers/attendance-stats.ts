import { http, HttpResponse } from 'msw';
import { mockSchool } from './classes-students';
import { summary, trend, classWise, breakdown } from '../../data/stats';
export const attendanceStatsHandlers = [
  http.get('/api/attendance/summary', ({ request }) =>
    HttpResponse.json(summary(mockSchool(), new URL(request.url).searchParams)),
  ),
  http.get('/api/attendance/trend', ({ request }) =>
    HttpResponse.json(trend(mockSchool(), new URL(request.url).searchParams)),
  ),
  http.get('/api/attendance/class-wise', ({ request }) =>
    HttpResponse.json(classWise(mockSchool(), new URL(request.url).searchParams)),
  ),
  http.get('/api/attendance/breakdown', ({ request }) =>
    HttpResponse.json(breakdown(mockSchool(), new URL(request.url).searchParams)),
  ),
];
