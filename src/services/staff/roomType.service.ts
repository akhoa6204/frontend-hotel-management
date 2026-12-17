import type { SearchFilter } from "@constant/internal/SearchFilter";
import type { ApiResponse } from "@constant/response/ApiResponse";
import type { RoomTypeResponse } from "@constant/response/RoomTypeResponse";
import httpClient from "..";
import type { RoomTypeCreationRequest } from "@constant/request/RoomTypeCreationRequest";
import type { RoomTypeUpdateRequest } from "@constant/request/RoomTypeUpdateRequest";

const BASE_URL = "/staff/room-types";
// Writes are admin-only on the backend.
const ADMIN_URL = "/admin/room-types";

const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

function toFormData(request: RoomTypeUpdateRequest): FormData {
  const form = new FormData();
  const { images, amenities, imageIds, ...fields } = request;
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) form.append(key, String(value));
  });
  if (amenities !== undefined) form.append("amenities", JSON.stringify(amenities.map(Number)));
  if (imageIds !== undefined) form.append("imageIds", JSON.stringify(imageIds));
  (images || []).forEach((file) => form.append("images", file));
  return form;
}

class StaffRoomTypeService {
  static async getList(
    params: SearchFilter = {},
  ): Promise<ApiResponse<RoomTypeResponse[]>> {
    return await httpClient.get(BASE_URL, { params });
  }

  static async getById(id: number): Promise<RoomTypeResponse> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}`);

    return data;
  }

  static async create(
    request: RoomTypeCreationRequest,
  ): Promise<RoomTypeResponse> {
    const { data } = await httpClient.post(ADMIN_URL, toFormData(request), MULTIPART);

    return data;
  }

  static async update(
    id: number,
    request: RoomTypeUpdateRequest,
  ): Promise<RoomTypeResponse> {
    const { data } = await httpClient.patch(`${ADMIN_URL}/${id}`, toFormData(request), MULTIPART);

    return data;
  }

  static async delete(id: number): Promise<void> {
    await httpClient.delete(`${ADMIN_URL}/${id}`);
  }
}

export default StaffRoomTypeService;
