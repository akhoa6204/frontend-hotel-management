import type { MonthlyReport } from "@constant/response/ReportResponse";
import httpClient from "..";

const BASE_URL = "/staff/reports";

export const StaffReportService = {
  async monthly(month: string, compare: string): Promise<MonthlyReport> {
    const { data } = await httpClient.get(BASE_URL, { params: { month, compare } });
    return data;
  },

  async exportMonthly(month: string, compare: string): Promise<Blob> {
    return await httpClient.get(`${BASE_URL}/export`, { params: { month, compare }, responseType: "blob" });
  },
};

export default StaffReportService;
