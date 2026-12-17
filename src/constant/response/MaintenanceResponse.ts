export type MaintenancePriority = "LOW" | "MEDIUM" | "HIGH";
export type MaintenanceStatus = "OPEN" | "IN_PROGRESS" | "WAITING_PARTS" | "DONE" | "CANCELLED";

export interface MaintenanceTicket {
  id: number;
  code: string;
  scope: "ROOM" | "COMMON";
  room: { id: number; name: string | null; status: string; roomType: { id: number; name: string } | null } | null;
  location: string | null;
  category: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  vendor: string | null;
  note: string | null;
  blocksRoom: boolean;
  expectedDoneAt: string | null;
  resolvedAt: string | null;
  reportedById: number | null;
  scheduleId: number | null;
  photos: MaintenancePhoto[];
  createdAt: string;
  updatedAt: string;
}

export interface MaintenancePhoto {
  id: number;
  url: string;
}

export interface MaintenanceSchedule {
  id: number;
  room: { id: number; name: string | null } | null;
  location: string | null;
  category: string;
  description: string;
  priority: MaintenancePriority;
  intervalDays: number;
  nextDueAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceScheduleCreateRequest {
  roomId?: number | null;
  location?: string | null;
  category: string;
  description: string;
  priority: MaintenancePriority;
  intervalDays: number;
  nextDueAt: string;
}

export type MaintenanceScheduleUpdateRequest = Partial<{
  category: string;
  description: string;
  priority: MaintenancePriority;
  intervalDays: number;
  nextDueAt: string;
  isActive: boolean;
}>;

export interface MaintenanceSummary {
  open: number;
  highOpen: number;
  unassigned: number;
  lastSevenDays: number;
  averageResolveHours: number | null;
  outOfServiceRooms: {
    room: NonNullable<MaintenanceTicket["room"]>;
    ticket: { id: number; code: string; category: string; description: string; expectedDoneAt: string | null };
    affectedBookings: { id: number; bookingCode: string; guestName: string; checkInDate: string }[];
  }[];
}

export interface MaintenanceCreateRequest {
  roomId?: number | null;
  location?: string | null;
  category: string;
  description: string;
  priority: MaintenancePriority;
  blocksRoom: boolean;
  vendor?: string | null;
  expectedDoneAt?: string | null;
}

export type MaintenanceUpdateRequest = Partial<{
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  vendor: string | null;
  note: string | null;
  expectedDoneAt: string | null;
}>;
