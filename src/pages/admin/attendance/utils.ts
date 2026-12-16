import dayjs from "dayjs";
import type { AttendanceStatus } from "@constant/response/AttendanceResponse";

export const STATUS_STYLE: Record<AttendanceStatus, { bg: string; fg: string }> = {
  UPCOMING: { bg: "#F2F4F7", fg: "#667085" },
  MISSING: { bg: "#FEF3F2", fg: "#B42318" },
  ABSENT: { bg: "#FEF3F2", fg: "#B42318" },
  ON_TIME: { bg: "#EAF6F0", fg: "#246548" },
  LATE: { bg: "#FFF5E5", fg: "#9A6518" },
  COMPLETE: { bg: "#EAF4FF", fg: "#1D6FC2" },
  LEFT_EARLY: { bg: "#FFF5E5", fg: "#9A6518" },
};

export const hhmm = (value: string | null) => (value ? dayjs(value).format("HH:mm") : "—");
export const shiftTime = (value: string) => value.slice(0, 5);

/** "06:02", or "21:55 (13/12)" when the time is on another day than `day`. */
export const clockLabel = (value: string | null, day: string) => {
  if (!value) return "—";
  const at = dayjs(value);
  return at.format("YYYY-MM-DD") === day ? at.format("HH:mm") : `${at.format("HH:mm")} (${at.format("DD/MM")})`;
};

export const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(-2).map((part) => part.charAt(0).toUpperCase()).join("");

export const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};
