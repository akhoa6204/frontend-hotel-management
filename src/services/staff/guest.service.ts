import type { ApiResponse } from "@constant/response/ApiResponse";
import type {
  Guest,
  GuestDetail,
  GuestDuplicate,
  GuestRequest,
  GuestSegment,
  GuestSummary,
} from "@constant/response/GuestResponse";
import httpClient from "..";

const BASE_URL = "/staff/guests";

export interface GuestListParams {
  page?: number;
  limit?: number;
  q?: string;
  segment?: GuestSegment;
}

export const StaffGuestService = {
  async list(params: GuestListParams): Promise<ApiResponse<Guest[]>> {
    return await httpClient.get(BASE_URL, { params });
  },

  async summary(): Promise<GuestSummary> {
    const { data } = await httpClient.get(`${BASE_URL}/summary`);
    return data;
  },

  async lookup(params: { phone?: string; email?: string; excludeId?: number }): Promise<GuestDuplicate | null> {
    const { data } = await httpClient.get(`${BASE_URL}/lookup`, { params });
    return data?.match ?? null;
  },

  async detail(id: number | string): Promise<GuestDetail> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}`);
    return data;
  },

  async create(body: GuestRequest): Promise<GuestDetail> {
    const { data } = await httpClient.post(BASE_URL, body);
    return data;
  },

  async update(id: number, body: Partial<GuestRequest>): Promise<GuestDetail> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}`, body);
    return data;
  },

  /** Downloads the CSV export with the same filters as the list. */
  async exportCsv(params: Pick<GuestListParams, "q" | "segment">): Promise<Blob> {
    return await httpClient.get(`${BASE_URL}/export`, { params, responseType: "blob" });
  },
};

export default StaffGuestService;
