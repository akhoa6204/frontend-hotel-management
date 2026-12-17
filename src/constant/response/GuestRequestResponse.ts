export type GuestRequestType = "HOUSEKEEPING" | "AMENITY" | "MAINTENANCE" | "FOOD" | "OTHER";
export type GuestRequestStatus = "OPEN" | "IN_PROGRESS" | "DONE" | "CANCELLED";

export const GUEST_REQUEST_TYPES: GuestRequestType[] = ["HOUSEKEEPING", "AMENITY", "MAINTENANCE", "FOOD", "OTHER"];

export interface GuestRequest {
  id: number;
  code: string;
  bookingId: number;
  bookingCode: string | null;
  guestName: string | null;
  guestPhone: string | null;
  room: { id: number; name: string } | null;
  type: GuestRequestType;
  content: string;
  status: GuestRequestStatus;
  source: "GUEST" | "STAFF";
  note: string | null;
  handledBy: { id: number; fullName: string } | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GuestRequestList {
  items: GuestRequest[];
  summary: Record<GuestRequestStatus, number>;
}
