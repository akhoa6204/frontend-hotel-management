import type { HouseKeepingTaskResponse } from "@constant/response/HousekeepingResponse";
import httpClient from "..";
import type { ApiResponse } from "@constant/response/ApiResponse";
import type { SearchFilter } from "@constant/internal/SearchFilter";
import type { SearchHouseKeepingTask } from "@constant/internal/SearchHousekeepingTask";
import type { HousekeepingCreationRequest } from "@constant/request/HousekeepingCreationRequest";
import type { HousekeepingUpdateRequest } from "@constant/request/HousekeepingUpdateRequest";

const BASE_URL = "/staff/housekeepings";

class StaffHousekeepingService {
  static async getList(
    params: SearchHouseKeepingTask & SearchFilter = {},
  ): Promise<ApiResponse<HouseKeepingTaskResponse[]>> {
    return await httpClient.get(BASE_URL, { params });
  }

  static async getMyList(
    params: SearchHouseKeepingTask & SearchFilter = {},
  ): Promise<ApiResponse<HouseKeepingTaskResponse[]>> {
    return await httpClient.get(`${BASE_URL}/me`, { params });
  }

  static async getById(id: number): Promise<HouseKeepingTaskResponse> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}`);

    return data;
  }

  static async create(
    request: HousekeepingCreationRequest,
  ): Promise<HouseKeepingTaskResponse> {
    const { data } = await httpClient.post(BASE_URL, request);

    return data;
  }

  static async autoAssign(): Promise<AutoAssignResult> {
    const { data } = await httpClient.post(`${BASE_URL}/auto-assign`);

    return data;
  }

  static async update(
    request: HousekeepingUpdateRequest,
  ): Promise<HouseKeepingTaskResponse> {
    const { id, ...body } = request;
    const { data } = await httpClient.patch(`${BASE_URL}/${id}`, body);

    return data;
  }
}

export default StaffHousekeepingService;

export type InspectionCategory = "MINIBAR" | "EQUIPMENT" | "LINEN" | "BATHROOM" | "LOST_FOUND";
export type InspectionItemStatus = "OK" | "USED" | "MISSING" | "DAMAGED" | "FOUND";

export interface InspectionItem {
  id: number | null;
  category: InspectionCategory;
  label: string;
  status: InspectionItemStatus;
  quantity: number;
  note: string | null;
  service: { id: number; name: string; type: string; price: number } | null;
  amount: number;
  waived: boolean;
  charged: boolean;
  photos: { id: number; url: string }[];
}

export interface InspectionChecklist {
  taskId: number;
  bookingId: number | null;
  taskStatus: string;
  saved: boolean;
  waiverRequiresApproval: boolean;
  items: InspectionItem[];
  totals: { charges: number; pending: number; waived: number; issues: number };
}

export interface InspectionItemInput {
  id: number | null;
  category: InspectionCategory;
  label: string;
  status: InspectionItemStatus;
  quantity: number;
  note: string | null;
  serviceId: number | null;
}

const INSPECTION = (id: number) => `${BASE_URL}/${id}/inspection`;

export const InspectionService = {
  async get(taskId: number): Promise<InspectionChecklist> {
    const { data } = await httpClient.get(INSPECTION(taskId));
    return data;
  },
  async save(taskId: number, items: InspectionItemInput[]): Promise<InspectionChecklist> {
    const { data } = await httpClient.put(INSPECTION(taskId), { items });
    return data;
  },
  async charge(taskId: number): Promise<InspectionChecklist> {
    const { data } = await httpClient.post(`${INSPECTION(taskId)}/charge`);
    return data;
  },
  async waive(taskId: number, itemId: number, waived: boolean): Promise<InspectionChecklist> {
    const { data } = await httpClient.patch(`${INSPECTION(taskId)}/items/${itemId}/waiver`, { waived });
    return data;
  },
  async addPhotos(taskId: number, itemId: number, files: File[]): Promise<InspectionChecklist> {
    const form = new FormData();
    files.forEach((file) => form.append("photos", file));
    const { data } = await httpClient.post(`${INSPECTION(taskId)}/items/${itemId}/photos`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  async removePhoto(taskId: number, itemId: number, photoId: number): Promise<InspectionChecklist> {
    const { data } = await httpClient.delete(`${INSPECTION(taskId)}/items/${itemId}/photos/${photoId}`);
    return data;
  },
};

export interface AutoAssignResult {
  assigned: number;
  unassigned: number;
  staffOnShift: number;
  byStaff: { staffId: number; fullName: string | null; count: number }[];
}
