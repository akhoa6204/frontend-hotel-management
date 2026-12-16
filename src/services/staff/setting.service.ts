import type { ApiResponse } from "@constant/response/ApiResponse";
import type {
  DeepPartial,
  SettingGroup,
  SettingsResponse,
} from "@constant/response/SettingsResponse";
import httpClient from "..";

const STAFF_URL = "/staff/settings";
const ADMIN_URL = "/admin/settings";

export const StaffSettingService = {
  async getAll(): Promise<SettingsResponse> {
    const { data } = await httpClient.get<ApiResponse<SettingsResponse>>(STAFF_URL);
    return data;
  },

  async update<G extends SettingGroup>(
    group: G,
    patch: DeepPartial<SettingsResponse[G]>,
  ): Promise<SettingsResponse[G]> {
    const { data } = await httpClient.patch<ApiResponse<SettingsResponse[G]>>(
      `${ADMIN_URL}/${group}`,
      patch,
    );
    return data;
  },
};

export default StaffSettingService;
