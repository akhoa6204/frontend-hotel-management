import type { SearchFilter } from "@constant/internal/SearchFilter";
import httpPublic from "..";
import type { ApiResponse } from "@constant/response/ApiResponse";
import type { ReviewResponse } from "@constant/response/ReviewResponse";
import type { ReviewOverviewResponse } from "@constant/response/ReviewOverviewResponse";

const BASE_URL = "/room-types";

export default class GuestReviewService {
  static async getReviewsByRoomType(
    params: SearchFilter & { roomTypeId: number },
  ): Promise<ApiResponse<ReviewResponse[]>> {
    try {
      const { roomTypeId, ...data } = params;
      return await httpPublic.get(`${BASE_URL}/${roomTypeId}/reviews`, {
        params: data,
      });
    } catch (e) {
      throw e;
    }
  }

  static async getOverviewReviewsByRoomType(
    roomTypeId: number,
  ): Promise<ReviewOverviewResponse> {
    const { data } = await httpPublic.get(
      `${BASE_URL}/${roomTypeId}/reviews/overview`,
    );
    return data;
  }
}
