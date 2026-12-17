import type { HotelSettings } from "@constant/response/SettingsResponse";
import httpPublic from "..";

export interface PublicSettingsResponse {
  hotel: HotelSettings;
  bookingPolicy: {
    checkInTime: string;
    checkOutTime: string;
    depositPercent: number;
    freeCancellationHours: number;
    children: { freeUnderAge: number; discountedUnderAge: number; discountedBreakfastPercent: number };
    extraBedPrice: number;
  };
}

const GuestSettingService = {
  async getPublic(): Promise<PublicSettingsResponse> {
    const { data } = await httpPublic.get("/settings/public");
    return data;
  },
};

export default GuestSettingService;
