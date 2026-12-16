import { useEffect, useRef } from "react";
import { socket } from "../socket";

type UseBookingSocketOptions<T> = {
  /** Booking to subscribe to; nothing happens while undefined. */
  bookingId?: number | string;
  /** Server event name, e.g. "room_inspected". */
  event: string;
  handler: (data: T) => void;
};

/**
 * Join a booking's realtime room on the backend (Socket.IO) and listen for
 * one event. Leaves the room on unmount or when bookingId changes.
 */
export default function useSocket<T = unknown>({
  bookingId,
  event,
  handler,
}: UseBookingSocketOptions<T>) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (bookingId === undefined || bookingId === null || bookingId === "") return;

    const join = () => socket.emit("join_booking", Number(bookingId));
    const listener = (data: T) => handlerRef.current(data);

    socket.on(event, listener);
    socket.on("connect", join);
    if (socket.connected) join();
    else socket.connect();

    return () => {
      socket.off(event, listener);
      socket.off("connect", join);
      if (socket.connected) socket.emit("leave_booking", Number(bookingId));
    };
  }, [bookingId, event]);
}
