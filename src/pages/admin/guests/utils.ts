import type { GuestTag } from "@constant/response/GuestResponse";

export const TAG_STYLE: Record<GuestTag | "RETURNING" | "FOREIGN", { bg: string; fg: string }> = {
  VIP: { bg: "#FFF5E5", fg: "#9A6518" },
  RETURNING: { bg: "#EAF6F0", fg: "#246548" },
  CORPORATE: { bg: "#EAF4FF", fg: "#1D6FC2" },
  BLACKLIST: { bg: "#FEF3F2", fg: "#B42318" },
  FOREIGN: { bg: "#F4F3FF", fg: "#5925DC" },
};

export const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(-2).map((part) => part[0]).join("").toUpperCase();

/** "53,1 tr ₫" style amounts used across the guest pages. */
export const shortVnd = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr ₫`;
  return `${value.toLocaleString("vi-VN")} ₫`;
};

export const isForeign = (nationality: string | null) => Boolean(nationality && !/vi[eệ]t\s*nam/i.test(nationality));

export const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};
