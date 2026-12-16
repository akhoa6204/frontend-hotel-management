export type AuditCategory = "BOOKING" | "PAYMENT" | "PRICING" | "ROOM" | "GUEST" | "STAFF" | "SYSTEM";

export interface AuditLog {
  id: number;
  at: string;
  actor: { id: number; fullName: string | null; roleName: string | null } | null;
  action: string;
  category: AuditCategory;
  entityType: string;
  entityId: string | null;
  method: string;
  path: string;
  details: { request?: Record<string, unknown>; result?: Record<string, string | number | boolean> } | null;
  ip: string | null;
}

export interface AuditFilters {
  actors: { id: number; fullName: string | null; roleName: string | null; count: number }[];
  categories: Partial<Record<AuditCategory, number>>;
}
