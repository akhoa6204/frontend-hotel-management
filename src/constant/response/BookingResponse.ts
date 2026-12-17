import type { BookingStatus } from "@enums/BookingStatus";
import type { RoomResponse } from "./RoomResponse";
import type { UserShortResponse } from "./UserShortResponse";

export interface BookingResponse {
  id: string;
  bookingCode: string;
  invoiceId: string;
  status: BookingStatus;
  checkInDate: string;
  checkOutDate: string;
  guestEmail: string;
  guestPhone: string;
  guestName: string;
  promotionCode?: string;
  estimatedArrivalTime: string;
  adults?: number;
  children?: number;
  childAges?: number[];
  extraBeds?: number;
  source?: "WEBSITE" | "PHONE" | "EMAIL" | "WALK_IN" | "OTHER";
  bookingForSomeoneElse: boolean;
  refundable: boolean;
  room: RoomResponse;
  staff?: UserShortResponse;
  customer?: UserShortResponse;

  inspected: boolean;
  inspectionTaskId?: number;
  finalAmount?: number;
  serviceChargeAmount?: number;
  taxAmount?: number;
  remainingAmount?: number;
  roomAmount?: number;
  roomDiscountAmount?: number;
  roomFinalAmount?: number;
  depositPaidAmount?: number;
  roomPaymentPaidAmount?: number;
  hasReview?: boolean;
}
