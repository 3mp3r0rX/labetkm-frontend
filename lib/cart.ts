import { apiRequest } from "./api";
import type {
  CartAPIResponse,
  AddCartItemRequest,
  UpdateCartItemRequest,
  GuestCheckoutRequest,
  GuestCheckoutResponse,
  GuestOrdersResponse,
} from "../types/api";

export const cartApi = {
  async getCart(token?: string, sessionId?: string): Promise<CartAPIResponse> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (sessionId) headers["X-Session-ID"] = sessionId;

    return apiRequest<CartAPIResponse>("/cart", { headers });
  },

  async addToCart(data: AddCartItemRequest, token?: string, sessionId?: string): Promise<void> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (sessionId) headers["X-Session-ID"] = sessionId;

    return apiRequest<void>("/cart/items", {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
  },

  async updateCartItem(itemId: string, data: UpdateCartItemRequest, token?: string, sessionId?: string): Promise<void> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (sessionId) headers["X-Session-ID"] = sessionId;

    return apiRequest<void>(`/cart/items/${itemId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(data),
    });
  },

  async removeFromCart(itemId: string, token?: string, sessionId?: string): Promise<void> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (sessionId) headers["X-Session-ID"] = sessionId;

    return apiRequest<void>(`/cart/items/${itemId}`, {
      method: "DELETE",
      headers,
    });
  },

  async clearCart(token?: string, sessionId?: string): Promise<void> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (sessionId) headers["X-Session-ID"] = sessionId;

    return apiRequest<void>("/cart", {
      method: "DELETE",
      headers,
    });
  },

  async guestCheckout(data: GuestCheckoutRequest, sessionId: string): Promise<GuestCheckoutResponse> {
    return apiRequest<GuestCheckoutResponse>("/cart/guest/checkout", {
      method: "POST",
      headers: {
        "X-Session-ID": sessionId,
      },
      body: JSON.stringify(data),
    });
  },

  async getGuestOrders(sessionId: string): Promise<GuestOrdersResponse> {
    return apiRequest<GuestOrdersResponse>("/cart/guest/orders", {
      headers: {
        "X-Session-ID": sessionId,
      },
    });
  },
};
