import type { ApiResponse } from "@constant/response/ApiResponse";
import type {
  MaintenanceCreateRequest,
  MaintenanceSchedule,
  MaintenanceScheduleCreateRequest,
  MaintenanceScheduleUpdateRequest,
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

  async addPhotos(id: number, files: File[]): Promise<MaintenanceTicket> {
    const formData = new FormData();
    files.forEach((file) => formData.append("photos", file));
    const { data } = await httpClient.post(`${BASE_URL}/${id}/photos`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async removePhoto(id: number, photoId: number): Promise<MaintenanceTicket> {
    const { data } = await httpClient.delete(`${BASE_URL}/${id}/photos/${photoId}`);
    return data;
  },

  async listSchedules(): Promise<MaintenanceSchedule[]> {
    const { data } = await httpClient.get(`${BASE_URL}/schedules`);
    return data;
  },

  async createSchedule(body: MaintenanceScheduleCreateRequest): Promise<MaintenanceSchedule> {
    const { data } = await httpClient.post(`${BASE_URL}/schedules`, body);
    return data;
  },

  async updateSchedule(id: number, body: MaintenanceScheduleUpdateRequest): Promise<MaintenanceSchedule> {
    const { data } = await httpClient.patch(`${BASE_URL}/schedules/${id}`, body);
    return data;
  },
};

export default StaffMaintenanceService;
