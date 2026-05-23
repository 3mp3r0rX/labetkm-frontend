import { apiRequest } from "./api";
import {
  AdminStatsResponse,
  AdminUsersResponse,
  SuccessResponse,
  UpdateUserRoleRequest,
  ProductsResponse,
  ProductResponse,
  Category,
} from "@/types/api";

export interface UpdateProductRequest {
  sku?: string;
  name?: string;
  description?: string;
  price?: number;
  expiry_date?: string;
  stock_quantity?: number;
  version: number;
}

export interface CategoriesListResponse {
  status: "OK";
  categories: Category[];
}

export const adminApi = {
  getAdminStats: async (token: string) => {
    return apiRequest<AdminStatsResponse>("/admin/stats/dashboard", {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getAllUsers: async (token: string) => {
    return apiRequest<AdminUsersResponse>("/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  suspendUser: async (userId: string, token: string) => {
    return apiRequest<SuccessResponse<void>>(`/admin/users/${userId}/suspend`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  reactivateUser: async (userId: string, token: string) => {
    return apiRequest<SuccessResponse<void>>(`/admin/users/${userId}/reactivate`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateUserRole: async (userId: string, data: UpdateUserRoleRequest, token: string) => {
    return apiRequest<SuccessResponse<void>>(`/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
  },

  getAllProducts: async (token: string, limit: number = 20, offset: number = 0) => {
    return apiRequest<ProductsResponse>(`/products/?limit=${limit}&offset=${offset}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getProduct: async (productId: string, token: string) => {
    return apiRequest<ProductResponse>(`/products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateProduct: async (productId: string, data: UpdateProductRequest, token: string) => {
    return apiRequest<ProductResponse>(`/products/${productId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
  },

  deleteProduct: async (productId: string, token: string) => {
    return apiRequest<SuccessResponse<void>>(`/products/${productId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getCategories: async () => {
    return apiRequest<CategoriesListResponse>("/categories/");
  },
};
