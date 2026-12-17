import type { ApiResponse } from "@constant/response/ApiResponse";
import type {
  DeepPartial,
  EmailTemplateType,
  SettingGroup,
  SettingsResponse,
} from "@constant/response/SettingsResponse";
import httpClient from "..";

const STAFF_URL = "/staff/settings";
const ADMIN_URL = "/admin/settings";

export type RoleAccess = "FULL" | "READ" | "NONE";
export interface RoleCapabilities {
  roles: ("MANAGER" | "RECEPTIONIST" | "HOUSEKEEPING")[];
  capabilities: { key: string; access: Record<string, RoleAccess> }[];
}

export const StaffSettingService = {
  async roles(): Promise<RoleCapabilities> {
    const { data } = await httpClient.get(`${STAFF_URL}/roles`);
    return data;
  },

  async previewEmail(payload: {
    type: EmailTemplateType;
    subject?: string;
    body?: string;
  }): Promise<{ subject: string; html: string; text: string }> {
    const { data } = await httpClient.post(`${ADMIN_URL}/emailTemplates/preview`, payload);
    return data;
  },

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
