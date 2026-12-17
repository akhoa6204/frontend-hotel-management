import type { SearchFilter } from "@constant/internal/SearchFilter";
import httpClient from "..";
import type { ApiResponse } from "@constant/response/ApiResponse";
import type { BookingResponse } from "@constant/response/BookingResponse";
import type { BookingCreationRequest } from "@constant/request/BookingCreationRequest";
import type { BookingUpdateRequest } from "@constant/request/BookingUpdateRequest";
import type { QuoteRequest } from "@constant/request/QuoteRequest";
import type { QuoteResponse } from "@constant/response/QuoteResponse";
import type { RoomCalendarResponse } from "@constant/response/RoomCalendarResponse";
import type { BookingCancelRequest } from "@constant/request/BookingCancelRequest";
import type {
  StayExtensionPreview,
  StayExtensionRequest,
} from "@constant/response/StayExtensionResponse";

const BASE_URL = "/staff/bookings";

class StaffBookingService {
  static async getList(
    params: SearchFilter,
  ): Promise<ApiResponse<BookingResponse[]>> {
    return await httpClient.get(BASE_URL, {
      params,
    });
  }

  static async getById(id: string): Promise<BookingResponse> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}`);

    return data;
  }

  static async create(
    request: BookingCreationRequest,
  ): Promise<BookingResponse> {
    const { data } = await httpClient.post(BASE_URL, request);

    return data;
  }

  static async update(request: BookingUpdateRequest): Promise<BookingResponse> {
    const { id, ...body } = request;
    const { data } = await httpClient.patch(`${BASE_URL}/${id}`, body);

    return data;
  }

  static async confirm(id: string): Promise<BookingResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}/confirm`);

    return data;
  }

  static async checkin(id: string): Promise<BookingResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}/check-in`);

    return data;
  }

  static async checkout(id: string): Promise<BookingResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}/check-out`);

    return data;
  }

  static async cancel(body: BookingCancelRequest): Promise<BookingResponse> {
    const { id, reason } = body;
    const { data } = await httpClient.patch(`${BASE_URL}/${id}/cancel`, {
      reason,
    });

    return data;
  }

  static async calendar(params: {
    from: string;
    to: string;
    roomTypeId?: number;
  }): Promise<RoomCalendarResponse> {
    const { data } = await httpClient.get(`${BASE_URL}/calendar`, { params });

    return data;
  }

  static async previewExtension(
    id: string,
    checkOut: string,
  ): Promise<StayExtensionPreview> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}/extension`, {
      params: { checkOut },
    });

    return data;
  }

  static async extendStay(
    id: string,
    body: StayExtensionRequest,
  ): Promise<BookingResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}/extend`, body);

    return data;
  }

  static async markNoShow(id: string): Promise<BookingResponse> {
    const { data } = await httpClient.patch(`${BASE_URL}/${id}/no-show`);

    return data;
  }

  static async previewLateCheckOut(id: string): Promise<LateCheckOutPreview> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}/late-checkout`);

    return data;
  }

  static async applyLateCheckOutFee(id: string): Promise<LateCheckOutPreview> {
    const { data } = await httpClient.post(`${BASE_URL}/${id}/late-checkout`);

    return data;
  }

  static async quote(request: QuoteRequest): Promise<QuoteResponse> {
    const { data } = await httpClient.post("/rooms/quote", request);

    return data;
  }
}

export default StaffBookingService;

export interface LateCheckOutPreview {
  tier: "NONE" | "PARTIAL" | "FULL_NIGHT";
  percent: number;
  nightlyRate: number;
  amount: number;
  checkOutAt: string;
  feeUntil: string;
  fullNightAt: string;
  appliedItemId: number | null;
  appliedAmount: number;
}
