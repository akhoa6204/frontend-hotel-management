import httpClient from "..";

export type GuestProfileSummary = {
  id: number;
  tags: string[];
  vip: boolean;
  blacklisted: boolean;
  note: string | null;
};

export type GlobalSearchResult = {
  bookings: {
    id: number;
    bookingCode: string;
    guestName: string;
    phone: string | null;
    status: string;
    checkIn: string;
    checkOut: string;
    room: { id: number; name: string | null; roomType: string | null } | null;
    guest: GuestProfileSummary | null;
  }[];
  guests: (GuestProfileSummary & { fullName: string; phone: string | null; email: string | null })[];
  rooms: { id: number; name: string | null; floor: number | null; status: string; roomType: string | null }[];
  invoices: { id: number; invoiceCode: string; status: string; bookingId: number; bookingCode: string | null; guestName: string | null }[];
};

export const StaffSearchService = {
  async search(q: string): Promise<GlobalSearchResult> {
    const { data } = await httpClient.get("/staff/search", { params: { q } });
    return data;
  },
  async bookingGuest(bookingId: string | number): Promise<GuestProfileSummary | null> {
    const { data } = await httpClient.get(`/staff/guests/by-booking/${bookingId}`);
    return data ?? null;
  },
};

export default StaffSearchService;
