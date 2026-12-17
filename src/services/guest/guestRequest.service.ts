import type { GuestRequest, GuestRequestType } from "@constant/response/GuestRequestResponse";
import httpClient from "..";

const GuestRequestService = {
  async list(bookingId: number | string): Promise<GuestRequest[]> {
    const { data } = await httpClient.get(`/bookings/${bookingId}/requests`);
    return data;
  },

  async create(bookingId: number | string, body: { type: GuestRequestType; content: string }): Promise<GuestRequest> {
    const { data } = await httpClient.post(`/bookings/${bookingId}/requests`, body);
    return data;
  },

  async cancel(bookingId: number | string, requestId: number): Promise<GuestRequest> {
    const { data } = await httpClient.patch(`/bookings/${bookingId}/requests/${requestId}/cancel`);
    return data;
  },
};

export default GuestRequestService;
