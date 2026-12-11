import { createContext, useContext } from "react";
import type { RoomDetailState } from "./useRoomDetail";

export const RoomDetailContext = createContext<RoomDetailState | null>(null);

export const useRoomDetailContext = () => {
  const ctx = useContext(RoomDetailContext);
  if (!ctx) throw new Error("useRoomDetailContext must be used inside <RoomDetail>");
  return ctx;
};
