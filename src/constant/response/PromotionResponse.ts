import type { DiscountType, PromotionStatus } from "src/enums/DiscountType";
import type { PromotionScope } from "src/enums/PromotionScope";

export interface PromotionResponse {
  id: number;
  name: string;
  description: string;
  code?: string;

  discountType: DiscountType;
  discountValue: number;

  startDate: string;
  endDate: string;

  active: boolean;
  priority: number;
  stackable: boolean;

  quotaUsed: number;
  quotaTotal: number;

  scope: PromotionScope;

  minTotal?: number;
  maxDiscountAmount?: number;

  autoApplied: boolean;

  roomTypeIds?: number[] | null;
  minNights?: number | null;
  minAdvanceDays?: number | null;
  maxAdvanceDays?: number | null;
  giftServiceId?: number | null;
  status?: PromotionStatus;
}
