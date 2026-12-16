import type { AttendanceCorrection, AttendanceDay, AttendanceRow, MyAttendance } from "@constant/response/AttendanceResponse";
import httpClient from "..";

const BASE_URL = "/staff/attendance";

export const StaffAttendanceService = {
  async day(date: string): Promise<AttendanceDay> {
    const { data } = await httpClient.get(BASE_URL, { params: { date } });
    return data;
  },

  async mine(): Promise<MyAttendance> {
    const { data } = await httpClient.get(`${BASE_URL}/me`);
    return data;
  },

  async checkIn(): Promise<MyAttendance> {
    const { data } = await httpClient.post(`${BASE_URL}/check-in`);
    return data;
  },

  async checkOut(): Promise<MyAttendance> {
    const { data } = await httpClient.post(`${BASE_URL}/check-out`);
    return data;
  },

  async correct(assignmentId: number, body: AttendanceCorrection): Promise<AttendanceRow> {
    const { data } = await httpClient.patch(`${BASE_URL}/${assignmentId}`, body);
    return data;
  },

  async exportMonth(month: string): Promise<Blob> {
    return await httpClient.get(`${BASE_URL}/export`, { params: { month }, responseType: "blob" });
  },
};

export default StaffAttendanceService;
