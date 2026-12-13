import type { AttendanceStatus, ClassRoom, IsoDate, Student } from './attendance';

/** Request and response shapes for each endpoint in the API contract (docs/ROADMAP.md). */

/** Query params shared by every `/api/attendance/*` endpoint. All optional. */
export interface AttendanceFilters {
  classId?: ClassRoom['id'];
  section?: string;
  studentId?: Student['id'];
  from?: IsoDate;
  to?: IsoDate;
  status?: AttendanceStatus;
}

/** `GET /api/students` */
export interface StudentsQuery {
  classId?: ClassRoom['id'];
  section?: string;
  /** Free-text search over name and roll number */
  q?: string;
}

/** `GET /api/attendance/summary`: one number per KPI card, plus a sparkline series for each. */
export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  classes: number;
  spark: {
    present: number[];
    absent: number[];
    late: number[];
    total: number[];
  };
}

/** `GET /api/attendance/trend`: one point per school day. */
export interface TrendPoint {
  date: IsoDate;
  presentPct: number;
  absentPct: number;
}

/** `GET /api/attendance/class-wise`: one bar per grade. */
export interface ClassWisePoint {
  grade: number;
  avgPct: number;
}

/** `GET /api/attendance/breakdown`: one donut slice per status. */
export interface BreakdownSlice {
  status: AttendanceStatus;
  count: number;
  pct: number;
}

/** One row of the records table. */
export interface RecordRow {
  id: string;
  student: Pick<Student, 'id' | 'name' | 'rollNo'>;
  /** e.g. "10-A" */
  classLabel: string;
  date: IsoDate;
  status: AttendanceStatus;
  /** The student's overall attendance percentage */
  attendancePct: number;
}

export type RecordSortKey = 'student' | 'class' | 'date' | 'status' | 'attendance';
export type SortDirection = 'asc' | 'desc';

/** `GET /api/attendance/records` */
export interface RecordsQuery extends AttendanceFilters {
  q?: string;
  /** Template literal type: exactly "<key>:<direction>", e.g. "date:desc" */
  sort?: `${RecordSortKey}:${SortDirection}`;
  page?: number;
  pageSize?: number;
}

/** A generic page of results; the records endpoint returns `Paginated<RecordRow>`. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** `GET /api/students/at-risk` */
export interface AtRiskStudent {
  student: Student;
  classLabel: string;
  pct: number;
}
