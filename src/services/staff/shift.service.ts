import type { SearchSchedule } from "@constant/internal/SearchSchedule";
import type { StaffShiftResponse } from "@constant/response/StaffShiftResponse";
import httpClient from "..";
import type { ShiftResponse } from "@constant/response/ShiftResponse";
import type { ShiftCreationRequest } from "@constant/request/ShiftCreationRequest";
import type { ApiResponse } from "@constant/response/ApiResponse";
import type { StaffShiftImportConfirmRequest } from "@constant/request/StaffShiftImportRequest";
import type {
  StaffShiftImportPreviewResponse,
  StaffShiftImportResultResponse,
} from "@constant/response/StaffShiftImportResponse";

const BASE_URL = "/staff/shifts";

class StaffShiftService {
  static async getMySchedule(
    params: SearchSchedule,
  ): Promise<StaffShiftResponse[]> {
    const { data } = await httpClient.get(`${BASE_URL}/me`, { params });

    return data;
  }

  static async getSchedule(
    params: SearchSchedule,
  ): Promise<ApiResponse<StaffShiftResponse[]>> {
    return await httpClient.get(BASE_URL, { params });
  }

  static async getDefinitions(): Promise<ShiftResponse[]> {
    const { data } = await httpClient.get(`${BASE_URL}/definitions`);

    return data;
  }

  static async create(request: ShiftCreationRequest): Promise<ShiftResponse> {
    const { data } = await httpClient.post(BASE_URL, request);

    return data;
  }

  static async remove(id: number): Promise<void> {
    await httpClient.delete(`${BASE_URL}/${id}`);
  }

  static async previewImport(file: File): Promise<StaffShiftImportPreviewResponse> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await httpClient.post<ApiResponse<StaffShiftImportPreviewResponse>>(
      `${BASE_URL}/import/preview`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  }

  static async revalidateImport(
    request: StaffShiftImportConfirmRequest,
  ): Promise<StaffShiftImportPreviewResponse> {
    const { data } = await httpClient.post<ApiResponse<StaffShiftImportPreviewResponse>>(
      `${BASE_URL}/import/preview`,
      request,
    );
    return data;
  }

  static async confirmImport(
    request: StaffShiftImportConfirmRequest,
  ): Promise<StaffShiftImportResultResponse> {
    const { data } = await httpClient.post<ApiResponse<StaffShiftImportResultResponse>>(
      `${BASE_URL}/import/confirm`,
      request,
    );
    return data;
  }
}

export default StaffShiftService;

export type ShiftRequestStatus = "PENDING" | "ACCEPTED" | "APPROVED" | "REJECTED" | "CANCELLED";
export type ShiftRequestStaff = { id: number; fullName: string | null; position: string };
export type ShiftRequestAssignment = { id: number; workDate: string; shift: ShiftResponse };
export type ShiftRequestResponse = {
  id: number;
  type: "REGISTER" | "SWAP";
  status: ShiftRequestStatus;
  requester: ShiftRequestStaff;
  targetStaff: ShiftRequestStaff | null;
  shift: ShiftResponse | null;
  workDate: string | null;
  assignment: ShiftRequestAssignment | null;
  targetAssignment: ShiftRequestAssignment | null;
  note: string | null;
  reviewNote: string | null;
  createdAt: string;
};
export type SwapColleague = ShiftRequestStaff & { assignments: ShiftRequestAssignment[] };
export type ShiftRequestCreate =
  | { type: "REGISTER"; shiftId: number; workDate: string; note?: string }
  | { type: "SWAP"; assignmentId: number; targetStaffId: number; targetAssignmentId?: number | null; note?: string };

export const ShiftRequestService = {
  async list(status?: ShiftRequestStatus): Promise<ShiftRequestResponse[]> {
    const { data } = await httpClient.get(`${BASE_URL}/requests`, { params: status ? { status } : {} });
    return data;
  },
  async colleagues(): Promise<SwapColleague[]> {
    const { data } = await httpClient.get(`${BASE_URL}/requests/colleagues`);
    return data;
  },
  async create(payload: ShiftRequestCreate): Promise<ShiftRequestResponse> {
    const { data } = await httpClient.post(`${BASE_URL}/requests`, payload);
    return data;
  },
  async respond(id: number, accept: boolean): Promise<ShiftRequestResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/requests/${id}/respond`, { accept });
    return data;
  },
  async cancel(id: number): Promise<ShiftRequestResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/requests/${id}/cancel`);
    return data;
  },
  async review(id: number, approve: boolean, note?: string): Promise<ShiftRequestResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/requests/${id}/review`, { approve, note });
    return data;
  },
};
