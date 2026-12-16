export type CashierMethod = "CASH" | "TRANSFER" | "CARD";
export type CashierTransactionState =
  | "PAID"
  | "DEPOSIT"
  | "PENDING"
  | "AWAITING_RECONCILIATION"
  | "FAILED"
  | "REFUNDED"
  | "REFUND_PENDING";

export interface CashierTransaction {
  id: number;
  at: string;
  invoiceId: number | null;
  invoiceCode: string | null;
  bookingId: number | null;
  bookingCode: string | null;
  guestName: string | null;
  room: string | null;
  type: "DEPOSIT" | "ROOM_PAYMENT" | "SERVICE_PAYMENT" | "REFUND";
  method: string;
  amount: number;
  status: string;
  state: CashierTransactionState;
  refundReason: string | null;
}

export interface CashierDebt {
  invoiceId: number;
  invoiceCode: string;
  bookingId: number;
  bookingCode: string;
  guestName: string;
  room: string | null;
  bookingStatus: string;
  checkOutDate: string;
  checkOutToday: boolean;
  amount: number;
}

export interface CashierShiftClose {
  id: number;
  closedAt: string;
  openingCash: number;
  cashIn: number;
  cashOut: number;
  expectedCash: number;
  countedCash: number;
  difference: number;
  note: string | null;
}

export interface CashierDay {
  date: string;
  collected: { amount: number; count: number };
  byMethod: Record<CashierMethod, { amount: number; count: number; pending: number }>;
  outstanding: { amount: number; count: number };
  counts: { transactions: number; invoices: number; refunds: number };
  transactions: CashierTransaction[];
  debts: CashierDebt[];
  drawer: { openingCash: number; cashIn: number; cashOut: number; expectedCash: number };
  allowedCashVariance: number;
  shiftClose: CashierShiftClose | null;
}

export interface CashierBooking {
  bookingId: number;
  bookingCode: string;
  guestName: string;
  room: string | null;
  bookingStatus: string;
  invoiceId: number;
  invoiceCode: string;
  invoiceStatus: string;
  total: number;
  paid: number;
  remaining: number;
  eInvoiceNumber: string | null;
  refundablePayments: { id: number; type: string; method: "CASH" | "TRANSFER"; amount: number; paidAt: string | null; refundable: number }[];
}

export interface EInvoiceRequest {
  invoiceId: number;
  buyerType: "PERSONAL" | "COMPANY";
  buyerName?: string | null;
  taxCode?: string | null;
  address?: string | null;
  email?: string | null;
}

export interface EInvoice {
  id: number;
  invoiceId: number;
  number: string;
  series: string;
  buyerName: string;
  email: string | null;
  amount: number;
}
