import type { ApiResponse } from "@constant/response/ApiResponse";
import type { GuestRequest, GuestRequestList, GuestRequestStatus, GuestRequestType } from "@constant/response/GuestRequestResponse";
import httpClient from "..";

const BASE_URL = "/staff/guest-requests";

export interface GuestRequestListParams {
  page?: number;
  limit?: number;
  q?: string;
  status?: "ACTIVE" | GuestRequestStatus;
  type?: GuestRequestType;
}

const StaffGuestRequestService = {
  async list(params: GuestRequestListParams): Promise<ApiResponse<GuestRequestList>> {
    return await httpClient.get(BASE_URL, { params });
  },

  async create(body: { bookingId: number; type: GuestRequestType; content: string }): Promise<GuestRequest> {
    const { data } = await httpClient.post(BASE_URL, body);
    return data;
  },

  async update(id: number, body: { status?: GuestRequestStatus; note?: string | null }): Promise<GuestRequest> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}`, body);
    return data;
  },
};

export default StaffGuestRequestService;
