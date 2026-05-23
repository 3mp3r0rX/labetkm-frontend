import { apiRequest } from "./api";
import type {
  Product,
  ProductResponse,
  UpdateSellerProductRequest,
  SellerDashboardStatsResponse,
  SellerRevenueStatsResponse,
  SellerTopProductsResponse,
  SellerOrdersResponse,
  SellerRecentOrdersResponse,
  SellerOrderItemsResponse,
} from "@/types/api";

interface ProductsMyResponse {
  status: "OK";
  products: Product[];
}

interface ProductsMyRequest {
  pagination: {
    limit: number;
    offset: number;
    category?: string;
  };
}

interface ProductFormData {
  sku: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  categories: string[];
  expiry_date: string;
}

export const sellerApi = {
  getSellerProducts: async (token: string, limit: number = 20, offset: number = 0, category?: string) => {
    const body: ProductsMyRequest = {
      pagination: { limit, offset, category },
    };
    return apiRequest<ProductsMyResponse>("/products/my", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
  },

  addSellerProduct: async (
    product: ProductFormData,
    token: string,
    imageFiles?: File[]
  ) => {
    const formData = new FormData();

    const payload: Record<string, unknown> = {
      sku: product.sku,
      name: product.name,
      price: product.price,
      description: product.description,
      stock_quantity: product.stock_quantity,
      categories: product.categories,
    };

    // Only include expiry_date if it has a value, otherwise let backend set it to null
    if (product.expiry_date) {
      payload.expiry_date = product.expiry_date;
    }

    formData.append("payload", JSON.stringify(payload));

    if (imageFiles && imageFiles.length > 0) {
      imageFiles.forEach((file) => {
        formData.append("images", file);
      });
    }

    return apiRequest<{ status: "Created"; productID: string }>("/products/", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      skipContentType: true,
    });
  },

  updateSellerProduct: async (
    id: string,
    product: UpdateSellerProductRequest,
    token: string
  ) => {
    const body: Record<string, unknown> = {};
    if (product.sku !== undefined) body.sku = product.sku;
    if (product.name !== undefined) body.name = product.name;
    if (product.description !== undefined) body.description = product.description;
    if (product.price !== undefined) body.price = product.price;
    if (product.expiry_date !== undefined) body.expiry_date = product.expiry_date;
    if (product.stock_quantity !== undefined) body.stock_quantity = product.stock_quantity;
    if (product.categories !== undefined) body.categories = product.categories;

    body.version = product.version ?? 0;

    return apiRequest<ProductResponse>(`/products/${id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  },

  deleteSellerProduct: async (id: string, token: string) => {
    return apiRequest<{ status: "OK"; message: string }>(`/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getDashboardStats: async (token: string) => {
    return apiRequest<SellerDashboardStatsResponse>("/seller/stats/dashboard", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getRevenueStats: async (token: string, startDate: string, endDate: string) => {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
    });
    return apiRequest<SellerRevenueStatsResponse>(`/seller/stats/revenue?${params}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getTopProducts: async (token: string, since?: string, limit: number = 10) => {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (since) params.append("since", since);
    return apiRequest<SellerTopProductsResponse>(`/seller/stats/top-products?${params}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getOrders: async (token: string) => {
    return apiRequest<SellerOrdersResponse>("/seller/orders", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getRecentOrders: async (token: string, page: number = 1, limit: number = 20) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    return apiRequest<SellerRecentOrdersResponse>(`/seller/orders/recent?${params}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getOrderItems: async (token: string) => {
    return apiRequest<SellerOrderItemsResponse>("/seller/orders/items", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
