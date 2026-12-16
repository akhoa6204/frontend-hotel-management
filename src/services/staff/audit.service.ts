import type { ApiResponse } from "@constant/response/ApiResponse";
import type { AuditCategory, AuditFilters, AuditLog } from "@constant/response/AuditResponse";
import httpClient from "..";

const BASE_URL = "/staff/audit-logs";

export interface AuditListParams {
  page?: number;
  limit?: number;
  q?: string;
  category?: AuditCategory;
  actorId?: number;
  from?: string;
  to?: string;
}

export const StaffAuditService = {
  async list(params: AuditListParams): Promise<ApiResponse<AuditLog[]>> {
    return await httpClient.get(BASE_URL, { params });
  },

  async filters(): Promise<AuditFilters> {
    const { data } = await httpClient.get(`${BASE_URL}/filters`);
    return data;
  },
};

export default StaffAuditService;
