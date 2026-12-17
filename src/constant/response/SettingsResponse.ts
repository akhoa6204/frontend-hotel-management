export type TimeOfDay = string; // "HH:mm"

export interface HotelSettings {
  name: string;
  taxCode: string | null;
  address: string;
  phone: string;
  email: string;
  logoUrl: string | null;
}

export interface BookingPolicySettings {
  checkInTime: TimeOfDay;
  checkOutTime: TimeOfDay;
  lateCheckOut: { feePercent: number; until: TimeOfDay; fullNightAfter: TimeOfDay };
  depositPercent: number;
  holdWithoutDepositUntil: TimeOfDay;
  autoCancelUnpaidHold: boolean;
  freeCancellationHours: number;
  lateCancellationMaxNights: number;
  noShowAt: TimeOfDay;
  refundOutsidePolicyRequiresApproval: boolean;
  children: { freeUnderAge: number; discountedUnderAge: number; discountedBreakfastPercent: number };
  extraBedPrice: number;
  requireIdForBooker: boolean;
  requireIdForCompanions: boolean;
  requireInspectionBeforeCheckout: boolean;
  waiverRequiresApproval: boolean;
}

export type VatBase = "AMOUNT" | "AMOUNT_PLUS_SERVICE";

export interface TaxFeeSettings {
  vatPercent: number;
  serviceChargePercent: number;
  vatBase: VatBase;
  roundingUnit: number;
  eInvoice: { templateCode: string | null; provider: string | null };
}

export type PaymentMethodKey = "CASH" | "TRANSFER" | "CARD" | "ONLINE";

export interface PaymentSettings {
  methods: Record<PaymentMethodKey, boolean>;
  cashFloat: number;
  allowedCashVariance: number;
}

export interface EmailTemplate {
  enabled: boolean;
  subject: string;
  body: string;
}

export interface EmailTemplateSettings {
  arrivalReminder: EmailTemplate & { daysBefore: number };
  cancellation: EmailTemplate;
  reviewInvite: EmailTemplate & { daysAfter: number };
}

export type EmailTemplateType = "ARRIVAL_REMINDER" | "CANCELLATION" | "REVIEW_INVITE";

export interface SettingsResponse {
  hotel: HotelSettings;
  bookingPolicy: BookingPolicySettings;
  taxFee: TaxFeeSettings;
  payment: PaymentSettings;
  emailTemplates: EmailTemplateSettings;
}

export type SettingGroup = keyof SettingsResponse;

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
