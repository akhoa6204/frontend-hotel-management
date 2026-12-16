import type { TaxFeeSettings } from "@constant/response/SettingsResponse";

export const formatVnd = (value: number) =>
  `${new Intl.NumberFormat("vi-VN").format(Number.isFinite(value) ? value : 0)} ₫`;

/** Same formula as calculateTaxAndFees in the backend. */
export const calculateTaxAndFees = (amount: number, taxFee: TaxFeeSettings) => {
  const unit = taxFee.roundingUnit > 0 ? taxFee.roundingUnit : 1;
  const round = (n: number) => Math.round(n / unit) * unit;
  const serviceCharge = round((amount * (taxFee.serviceChargePercent || 0)) / 100);
  const vatBase = taxFee.vatBase === "AMOUNT_PLUS_SERVICE" ? amount + serviceCharge : amount;
  const vat = round((vatBase * (taxFee.vatPercent || 0)) / 100);
  return { serviceCharge, vatBase, vat, total: amount + serviceCharge + vat };
};
