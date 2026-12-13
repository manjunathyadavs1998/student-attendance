/**
 * Domain types: the things the app is about. They mirror what the API returns
 * (see "API contract" in docs/ROADMAP.md), so a real backend can replace MSW later.
 */

/** `as const` keeps the literal values, so the type below is derived from this one list. */
export const ATTENDANCE_STATUSES = ['present', 'absent', 'late'] as const;

/** 'present' | 'absent' | 'late': also the names of the status colour tokens. */
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

/** Dates travel as ISO strings (`2026-12-09`), never as Date objects: they survive JSON. */
export type IsoDate = string;

export interface ClassRoom {
  id: string;
  grade: number;
  section: string;
}

export interface Student {
  id: string;
  /** Roll number shown in the UI, e.g. "STU-1001" */
  rollNo: string;
  name: string;
  classId: ClassRoom['id'];
}

export interface AttendanceRecord {
  id: string;
  studentId: Student['id'];
  date: IsoDate;
  status: AttendanceStatus;
}
