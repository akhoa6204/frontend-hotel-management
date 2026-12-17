import type {
  CashierBooking,
  CashierDay,
  CashierMethod,
  CashierShiftClose,
  EInvoice,
  EInvoiceRequest,
} from "@constant/response/CashierResponse";
import httpClient from "..";

const BASE_URL = "/staff/cashier";

export const StaffCashierService = {
  async day(date?: string): Promise<CashierDay> {
    const { data } = await httpClient.get(BASE_URL, { params: date ? { date } : {} });
    return data;
  },

  async lookup(q: string): Promise<CashierBooking[]> {
    const { data } = await httpClient.get(`${BASE_URL}/lookup`, { params: { q } });
    return data ?? [];
  },

  async closeShift(body: { date: string; countedCash: number; note?: string | null }): Promise<CashierShiftClose> {
    const { data } = await httpClient.post(`${BASE_URL}/shift-close`, body);
    return data;
  },

  async issueEInvoice(body: EInvoiceRequest): Promise<EInvoice> {
    const { data } = await httpClient.post(`${BASE_URL}/e-invoices`, body);
    return data;
  },

  /** Receipt: creates the payment; cash and card are confirmed at once, transfers wait for SePay. */
  async collect(body: { invoiceId: number; amount: number; method: CashierMethod; type: "DEPOSIT" | "ROOM_PAYMENT" | "SERVICE_PAYMENT" }): Promise<{ paymentId: number; confirmed: boolean }> {
    const { data } = await httpClient.post("/admin/payments", body);
    const paymentId = Number(data?.paymentId ?? data?.id);
    if (body.method === "TRANSFER") return { paymentId, confirmed: false };
    await httpClient.patch(`/admin/payments/${paymentId}`, { status: "SUCCESS" });
    return { paymentId, confirmed: true };
  },

  async refund(paymentId: number, body: { amount: number; method: "CASH" | "TRANSFER"; reason: string }) {
    const { data } = await httpClient.post(`/staff/payments/${paymentId}/refunds`, body);
    return data as { id: number; status: string; amount: number; method: string };
  },

  /** Marks a pending CASH refund as paid out (SUCCESS) or cancelled (FAILED). */
  async setRefundStatus(refundId: number, status: "SUCCESS" | "FAILED") {
    const { data } = await httpClient.patch(`/staff/refunds/${refundId}/status`, { status });
    return data;
  },
};

export default StaffCashierService;
