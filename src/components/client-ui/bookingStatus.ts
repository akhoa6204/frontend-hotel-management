import type { BookingStatus } from "@enums/BookingStatus";
import type { PillTone } from "./StatusPill";

/** Pill colour for each booking status, shared by the booking list and detail. */
export const bookingStatusTone: Record<BookingStatus, PillTone> = {
  PENDING: "neutral",
  CONFIRMED: "success",
  CHECKED_IN: "solid",
  CHECKED_OUT: "info",
  CANCELLED: "error",
  OVERDUE: "error",
  NO_SHOW: "neutral",
};
