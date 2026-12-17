import type { InvoiceResponse } from "@constant/response/InvoiceResponse";
import type { InvoicePrint } from "@constant/response/InvoicePrintResponse";
import httpClient from "..";
import type { InvoiceItemCreationRequest } from "@constant/request/InvoiceItemCreationRequest";
import type { InvoiceItemUpdateRequest } from "@constant/request/InvoiceItemUpdateRequest";

const BASE_URL = "/staff/invoices";

class StaffInvoiceService {
  static async getPrint(id: string | number): Promise<InvoicePrint> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}/print`);
    return data;
  }

  static async sendEmail(id: string | number, to?: string): Promise<{ invoiceId: number; to: string; sentAt: string }> {
    const { data } = await httpClient.post(`${BASE_URL}/${id}/email`, to ? { to } : {});
    return data;
  }

  static async getById(id: string): Promise<InvoiceResponse> {
    const { data } = await httpClient.get(`/admin/invoices/${id}`);

    return data;
  }

  static async addInvoiceItem(
    request: InvoiceItemCreationRequest,
  ): Promise<InvoiceResponse> {
    const { invoiceId, ...body } = request;
    const { data } = await httpClient.post(
      `${BASE_URL}/${invoiceId}/invoice-items`,
      body,
    );

    return data;
  }

  static async updateInvoiceItem(
    request: InvoiceItemUpdateRequest,
  ): Promise<InvoiceResponse> {
    const { id, ...body } = request;
    const { data } = await httpClient.patch(
      `${BASE_URL}/invoice-items/${id}`,
      body,
    );

    return data;
  }

  static async deleteInvoiceItem(
    invoiceItemId: number,
  ): Promise<InvoiceResponse> {
    const { data } = await httpClient.delete(
      `${BASE_URL}/invoice-items/${invoiceItemId}`,
    );

    return data;
  }
}

export default StaffInvoiceService;
