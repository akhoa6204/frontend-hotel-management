export type AttendanceStatus = "UPCOMING" | "MISSING" | "ABSENT" | "ON_TIME" | "LATE" | "COMPLETE" | "LEFT_EARLY";

export interface AttendanceRow {
  assignmentId: number;
  workDate: string;
  staff: { id: number; userId: number; fullName: string; position: string };
  shift: { id: number; code: string; name: string; startTime: string; endTime: string };
  startAt: string;
  endAt: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  lateMinutes: number;
  status: AttendanceStatus;
  onShift: boolean;
  hours: number | null;
  note: string | null;
  edited: boolean;
}

export interface AttendanceDay {
  date: string;
  summary: { onShift: number; late: number; missing: number; monthHours: number };
  rows: AttendanceRow[];
}

export interface MyAttendance {
  date: string;
  rows: AttendanceRow[];
  canCheckIn: number | null;
  canCheckOut: number | null;
}

export interface AttendanceCorrection {
  checkInAt?: string | null;
  checkOutAt?: string | null;
  note: string;
}
