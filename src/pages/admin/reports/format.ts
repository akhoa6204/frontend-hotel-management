const vn = (value: number, digits = 0) => value.toLocaleString("vi-VN", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const vnd = (value: number) => `${vn(Math.round(value))} ₫`;
export const percent = (value: number, digits = 1) => `${vn(value, digits)}%`;
/** 1.725.000.000 → "1,73 tỷ ₫"; 348.500.000 → "348,5 tr ₫". */
export const shortVnd = (value: number) => {
  if (Math.abs(value) >= 1e9) return `${vn(value / 1e9, 2)} tỷ ₫`;
  if (Math.abs(value) >= 1e6) return `${vn(value / 1e6, 1)} tr ₫`;
  return vnd(value);
};
export const billions = (value: number) => vn(value / 1e9, 2);
export const signed = (value: number, digits = 1) => `${value > 0 ? "+" : ""}${vn(value, digits)}`;
