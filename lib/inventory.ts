import { apiRequest } from "./api";
import type {
  LowStockResponse,
  RestockRequest,
  InventoryStatsResponse,
  InventoryLogsResponse,
} from "../types/api";

export const inventoryApi = {
  async getLowStockProducts(token: string): Promise<LowStockResponse> {
    return apiRequest<LowStockResponse>("/inventory/low-stock", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async restockProduct(data: RestockRequest, token: string): Promise<void> {
    return apiRequest<void>("/inventory/restock", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async getInventoryStats(token: string): Promise<InventoryStatsResponse> {
    return apiRequest<InventoryStatsResponse>("/inventory/stats", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getInventoryLogs(token: string, productId: string, limit?: number, offset?: number): Promise<InventoryLogsResponse> {
    const queryParams = new URLSearchParams();
    if (limit !== undefined) queryParams.append("limit", limit.toString());
    if (offset !== undefined) queryParams.append("offset", offset.toString());

    return apiRequest<InventoryLogsResponse>(`/inventory/logs/${productId}?${queryParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
