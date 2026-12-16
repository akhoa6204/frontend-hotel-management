import type { PaymentCreationRequest } from "@constant/request/PaymentCreationRequest";
import httpClient from "..";
import type { PaymentUpdateRequest } from "@constant/request/PaymentUpdateRequest";
import type { CheckoutLinkResponse } from "@constant/response/CheckoutLinkResponse";
import type { PaymentResponse } from "@constant/response/PaymentResponse";

const BASE_URL = "/staff/payments";
// Creating and updating payments is served under /admin; checkout links are shared with customers.
const ADMIN_URL = "/admin/payments";
const CHECKOUT_URL = "/payments";

class StaffPaymentService {
  static async create(
    request: PaymentCreationRequest,
  ): Promise<PaymentResponse> {
    const { data } = await httpClient.post(ADMIN_URL, request);

    return data;
  }

  static async getById(id: number): Promise<PaymentResponse> {
    const { data } = await httpClient.get(`${BASE_URL}/${id}`);

    return data;
  }

  static async update(request: PaymentUpdateRequest): Promise<PaymentResponse> {
    const { paymentId, ...body } = request;
    const { data } = await httpClient.patch(`${ADMIN_URL}/${paymentId}`, body);

    return data;
  }

  static async createCheckoutLink(
    paymentId: number,
  ): Promise<CheckoutLinkResponse> {
    const { data } = await httpClient.post(
      `${CHECKOUT_URL}/${paymentId}/checkout-link`,
    );

    return data;
  }
}

export default StaffPaymentService;
