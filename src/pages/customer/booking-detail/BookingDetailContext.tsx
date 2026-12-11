import { createContext, useContext } from "react";
import type { BookingDetailState } from "./useBookingDetail";

export const BookingDetailContext = createContext<BookingDetailState | null>(null);

export const useBookingDetailContext = () => {
  const ctx = useContext(BookingDetailContext);
  if (!ctx) throw new Error("useBookingDetailContext must be used inside <BookingDetailPage>");
  return ctx;
};
