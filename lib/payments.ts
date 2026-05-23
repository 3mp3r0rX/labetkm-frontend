import { apiRequest } from "./api";
import type {
  RecordPaymentRequest,
  UnpaidOrdersResponse,
  PaymentStatsResponse,
  PaymentHistoryResponse,
} from "../types/api";

export const paymentsApi = {
  async recordPayment(orderId: string, data: RecordPaymentRequest, token: string): Promise<void> {
    return apiRequest<void>(`/payments/orders/${orderId}/record`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async getUnpaidOrders(token: string): Promise<UnpaidOrdersResponse> {
    return apiRequest<UnpaidOrdersResponse>("/payments/orders/unpaid", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getPaymentStats(token: string, fromDate?: string): Promise<PaymentStatsResponse> {
    const queryParams = new URLSearchParams();
    if (fromDate) queryParams.append("from_date", fromDate);

    return apiRequest<PaymentStatsResponse>(`/payments/stats?${queryParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getPaymentHistory(token: string, orderId: string): Promise<PaymentHistoryResponse> {
    return apiRequest<PaymentHistoryResponse>(`/payments/orders/${orderId}/history`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
