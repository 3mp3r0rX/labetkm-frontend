import { apiRequest } from "./api";
import type {
  AddToWishlistRequest,
  CreateWishlistResponse,
  WishlistCountResponse,
  WishlistResponse,
  WishlistCheckResponse,
} from "../types/api";

export const wishlistApi = {
  async addToWishlist(data: AddToWishlistRequest, token: string): Promise<CreateWishlistResponse> {
    return apiRequest<CreateWishlistResponse>("/wishlist", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async getWishlist(token: string, limit?: number, offset?: number): Promise<WishlistResponse> {
    const queryParams = new URLSearchParams();
    if (limit !== undefined) queryParams.append("limit", limit.toString());
    if (offset !== undefined) queryParams.append("offset", offset.toString());

    return apiRequest<WishlistResponse>(`/wishlist?${queryParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getWishlistCount(token: string): Promise<WishlistCountResponse> {
    return apiRequest<WishlistCountResponse>("/wishlist/count", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async checkInWishlist(productId: string, token: string): Promise<WishlistCheckResponse> {
    return apiRequest<WishlistCheckResponse>(`/wishlist/check/${productId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async removeFromWishlist(productId: string, token: string): Promise<void> {
    return apiRequest<void>(`/wishlist/${productId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async clearWishlist(token: string): Promise<void> {
    return apiRequest<void>("/wishlist", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
