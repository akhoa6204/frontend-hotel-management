import type { BookingStatus } from "@enums/BookingStatus";

export interface RoomCalendarRoom {
  id: number;
  name: string | null;
  status: string;
  roomType: { id: number; name: string };
}

export interface RoomCalendarBooking {
  id: number;
  bookingCode: string;
  roomId: number;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  status: BookingStatus;
}

export interface RoomCalendarResponse {
  from: string;
  to: string;
  rooms: RoomCalendarRoom[];
  bookings: RoomCalendarBooking[];
  freeByDay: { date: string; free: number }[];
}
