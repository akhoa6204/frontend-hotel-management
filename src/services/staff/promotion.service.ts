import type { SearchFilter } from "@constant/internal/SearchFilter";
import type { ApiResponse } from "@constant/response/ApiResponse";
import type { PromotionResponse } from "@constant/response/PromotionResponse";
import httpClient from "..";
import type { PromotionCreationRequest } from "@constant/request/PromotionCreationRequest";
import type { PromotionUpdateRequest } from "@constant/request/PromotionUpdateRequest";

const BASE_URL = "/staff/promotions";
// Writes are admin-only on the backend.
const ADMIN_URL = "/admin/promotions";

class StaffPromotionService {
  static async getList(
    params: SearchFilter = {},
  ): Promise<ApiResponse<PromotionResponse[]>> {
    return await httpClient.get(BASE_URL, { params });
  }

  static async getById(id: number): Promise<PromotionResponse> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}`);

    return data;
  }

  static async create(
    request: PromotionCreationRequest,
  ): Promise<PromotionResponse> {
    const { data } = await httpClient.post(ADMIN_URL, request);

    return data;
  }

  static async update(
    id: number,
    request: PromotionUpdateRequest,
  ): Promise<PromotionResponse> {
    const { data } = await httpClient.patch(`${ADMIN_URL}/${id}`, request);

    return data;
  }

  static async delete(id: number): Promise<void> {
    await httpClient.delete(`${ADMIN_URL}/${id}`);
  }
}

export default StaffPromotionService;
