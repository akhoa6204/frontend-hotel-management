import type {
  BulkRatesRequest,
  BulkRatesResult,
  PricingRule,
  PricingRuleRequest,
  RateCalendar,
} from "@constant/response/PricingResponse";
import httpClient from "..";

const BASE_URL = "/staff/pricing";

export const StaffPricingService = {
  async calendar(from: string, days = 14): Promise<RateCalendar> {
    const { data } = await httpClient.get(`${BASE_URL}/calendar`, { params: { from, days } });
    return data;
  },

  async saveRates(changes: { roomTypeId: number; date: string; price: number | null }[]): Promise<{ saved: number; cleared: number }> {
    const { data } = await httpClient.put(`${BASE_URL}/rates`, { changes });
    return data;
  },

  async bulk(body: BulkRatesRequest): Promise<BulkRatesResult> {
    const { data } = await httpClient.post(`${BASE_URL}/rates/bulk`, body);
    return data;
  },

  async rules(): Promise<PricingRule[]> {
    const { data } = await httpClient.get(`${BASE_URL}/rules`);
    return data ?? [];
  },

  async createRule(body: PricingRuleRequest): Promise<PricingRule> {
    const { data } = await httpClient.post(`${BASE_URL}/rules`, body);
    return data;
  },

  async updateRule(id: number, body: Partial<PricingRuleRequest>): Promise<PricingRule> {
    const { data } = await httpClient.patch(`${BASE_URL}/rules/${id}`, body);
    return data;
  },

  async deleteRule(id: number): Promise<void> {
    await httpClient.delete(`${BASE_URL}/rules/${id}`);
  },
};

export default StaffPricingService;
