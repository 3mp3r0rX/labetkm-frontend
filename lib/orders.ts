import { apiRequest } from "./api";
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderHistoryResponse,
  OrderTrackerResponse,
} from "../types/api";

export const ordersApi = {
  async createOrder(data: CreateOrderRequest, token: string): Promise<CreateOrderResponse> {
    return apiRequest<CreateOrderResponse>("/orders/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async getOrder(orderId: string, token: string): Promise<string> {
    return apiRequest<string>(`/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getOrderHistory(token: string): Promise<OrderHistoryResponse> {
    return apiRequest<OrderHistoryResponse>("/orders/history", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async trackOrders(token: string): Promise<OrderTrackerResponse> {
    return apiRequest<OrderTrackerResponse>("/orders/tracker", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
