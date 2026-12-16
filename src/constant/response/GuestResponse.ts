export type GuestTag = "VIP" | "CORPORATE" | "BLACKLIST";
export type GuestSegment = "ALL" | "IN_HOUSE" | "RETURNING" | GuestTag;
export type GuestIdType = "CCCD" | "PASSPORT";

export interface GuestStats {
  stays: number;
  nights: number;
  totalSpend: number;
  averageSpend: number;
  firstStayAt: string | null;
  lastStayAt: string | null;
  inHouse: boolean;
  returning: boolean;
  averageRating: number | null;
  reviewCount: number;
  latest: { type: "IN_HOUSE" | "ARRIVING" | "LAST_STAY" | "NONE"; date: string | null; room: string | null };
}

export interface Guest {
  id: number;
  fullName: string;
  phone: string | null;
  email: string | null;
  idType: GuestIdType | null;
  idNumber: string | null;
  dob: string | null;
  nationality: string | null;
  address: string | null;
  tags: GuestTag[];
  note: string | null;
  createdAt: string;
  updatedAt: string;
  stats: GuestStats;
}

export interface GuestBooking {
  id: number;
  bookingCode: string;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  room: { id: number; name: string | null; roomType: string | null } | null;
  total: number;
  source: "WEBSITE" | "FRONT_DESK";
}

export interface GuestDetail extends Guest {
  preferredSource: "WEBSITE" | "FRONT_DESK" | null;
  bookings: GuestBooking[];
  reviews: { bookingCode: string; overall: number; comment: string | null; createdAt: string }[];
}

export interface GuestSummary {
  total: number;
  returningRate: number;
  newThisMonth: number;
  inHouse: number;
  segments: Record<GuestSegment, number>;
}

export interface GuestDuplicate {
  id: number;
  fullName: string;
  phone: string | null;
  email: string | null;
  stays: number;
}

export interface GuestRequest {
  fullName: string;
  phone?: string | null;
  email?: string | null;
  idType?: GuestIdType | null;
  idNumber?: string | null;
  dob?: string | null;
  nationality?: string | null;
  address?: string | null;
  tags?: GuestTag[];
  note?: string | null;
}
