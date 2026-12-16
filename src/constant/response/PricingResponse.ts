export type PricingRuleType = "WEEKEND" | "SEASON" | "LONG_STAY" | "EARLY_BIRD" | "LAST_MINUTE";
export type PricingChannel = "WEBSITE" | "FRONT_DESK" | "OTA";

export interface RateCell {
  date: string;
  price: number;
  source: "BASE" | "RULE" | "OVERRIDE";
  rule: { id: number; name: string; type: PricingRuleType; adjustmentPercent: number } | null;
}

export interface RateCalendar {
  from: string;
  to: string;
  days: { date: string; weekday: number; holiday: boolean; occupancy: number }[];
  roomTypes: { id: number; name: string; basePrice: number; rates: RateCell[] }[];
}

export interface PricingRule {
  id: number;
  name: string;
  type: PricingRuleType;
  adjustmentPercent: number;
  conditions: Record<string, unknown>;
  channels: PricingChannel[];
  isActive: boolean;
}

export interface PricingRuleRequest {
  name: string;
  type: PricingRuleType;
  adjustmentPercent: number;
  conditions: Record<string, unknown>;
  channels: PricingChannel[];
  isActive?: boolean;
}

export interface BulkRatesRequest {
  roomTypeIds: number[];
  from: string;
  to: string;
  weekdays: number[];
  mode: "FIXED" | "PERCENT" | "AMOUNT";
  value: number;
  preview?: boolean;
}

export interface BulkRatesResult {
  preview: boolean;
  changed: number;
  nights: number;
  samples: { roomTypeId: number; name: string; basePrice: number; newPrice: number }[];
}
