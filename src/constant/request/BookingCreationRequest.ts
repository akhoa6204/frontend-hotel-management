export type BookingCreationRequest = {
  checkInDate: string;
  checkOutDate: string;
  guestEmail?: string;
  guestPhone: string;
  guestName: string;
  promotionCode?: string;
  estimatedArrivalTime?: string;
  bookingForSomeoneElse?: boolean;
  staffId?: string;
  customerId?: string;
  roomId: number;
  locale?: "VI" | "EN";
  adults?: number;
  children?: number;
  childAges?: number[];
  extraBeds?: number;
  source?: "WEBSITE" | "PHONE" | "EMAIL" | "WALK_IN" | "OTHER";
  /** Staff only: pay, confirm and check in now (check-in must be today). */
  walkIn?: boolean;
  paymentMethod?: "CASH" | "CARD" | "TRANSFER";
};
