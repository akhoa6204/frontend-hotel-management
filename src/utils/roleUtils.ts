import type { UserShortResponse } from "@constant/response/UserShortResponse";
import type { UserRole } from "src/enums/UserRole";

export const isManager = (user?: UserShortResponse): boolean =>
  user?.roleName === "ADMIN" || user?.roleName === "MANAGER";

export const isCustomer = (user?: UserShortResponse): boolean =>
  user?.roleName === "USER";

export const hasRole = (user?: UserShortResponse, role?: UserRole): boolean =>
  user?.roleName === role;

export const hasAnyRole = (
  user?: UserShortResponse,
  roles: UserRole[] = [],
): boolean => {
  if (!user) return false;
  return roles.includes(user.roleName);
};

export const canAccessManager = (user?: UserShortResponse): boolean =>
  isManager(user);

/** Where a staff member lands after login or when a page is not for them. */
export const staffHomePath = (user?: UserShortResponse): string => {
  if (isManager(user)) return "/manager/dashboard";
  if (user?.roleName === "RECEPTIONIST") return "/manager/front-desk";
  if (user?.roleName === "HOUSEKEEPING") return "/manager/housekeeping-tasks";
  return "/";
};

export const canAccessCustomer = (user?: UserShortResponse): boolean =>
  isCustomer(user) || isManager(user);
