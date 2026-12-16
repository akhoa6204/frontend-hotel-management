import type { ApiResponse } from "@constant/response/ApiResponse";
import type {
  MaintenanceCreateRequest,
  MaintenanceSummary,
  MaintenanceTicket,
  MaintenanceUpdateRequest,
} from "@constant/response/MaintenanceResponse";
import httpClient from "..";

const BASE_URL = "/staff/maintenance";

export interface MaintenanceListParams {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  scope?: "ROOM" | "COMMON";
}

export const StaffMaintenanceService = {
  async list(params: MaintenanceListParams): Promise<ApiResponse<MaintenanceTicket[]>> {
    return await httpClient.get(BASE_URL, { params });
  },

  async summary(): Promise<MaintenanceSummary> {
    const { data } = await httpClient.get(`${BASE_URL}/summary`);
    return data;
  },

  async create(body: MaintenanceCreateRequest): Promise<MaintenanceTicket> {
    const { data } = await httpClient.post(BASE_URL, body);
    return data;
  },

  async update(id: number, body: MaintenanceUpdateRequest): Promise<MaintenanceTicket> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}`, body);
    return data;
  },

  async reopenRoom(id: number): Promise<MaintenanceTicket> {
    const { data } = await httpClient.post(`${BASE_URL}/${id}/reopen-room`, {
      equipmentTested: true,
      roomCleaned: true,
    });
    return data;
  },
};

export default StaffMaintenanceService;
