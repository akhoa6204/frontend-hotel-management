export interface ReportKpi {
  value: number;
  previous: number;
  delta: number | null;
}

export interface MonthlyReport {
  month: string;
  compare: string;
  partial: boolean;
  countedThrough: string | null;
  rooms: number;
  availableNights: number;
  soldNights: number;
  kpis: { occupancy: ReportKpi; adr: ReportKpi; revpar: ReportKpi; roomRevenue: ReportKpi };
  yearly: { month: string; label: string; revenue: number | null; occupancy: number | null; partial: boolean }[];
  sources: { key: "WEBSITE" | "FRONT_DESK"; count: number; percent: number }[];
  cancelRate: number;
  averageStay: number;
  averageLeadDays: number;
  byRoomType: { id: number; name: string; rooms: number; soldNights: number; occupancy: number; adr: number; revenue: number; share: number }[];
  total: { rooms: number; soldNights: number; occupancy: number; adr: number; revenue: number; share: number };
  lowestOccupancy: { id: number; name: string; occupancy: number } | null;
}
