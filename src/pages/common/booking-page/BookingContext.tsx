import { createContext, useContext } from "react";
import type { BookingState } from "./useBooking";

export const BookingContext = createContext<BookingState | null>(null);

export const useBookingContext = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBookingContext must be used inside <BookingPage>");
  return ctx;
};
