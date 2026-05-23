import { apiRequest } from "./api";
import type {
  CreateReviewRequest,
  CreateReviewResponse,
  ProductReviewsResponse,
  ReviewResponse,
  MyReviewsResponse,
  UpdateReviewRequest,
  VoteReviewRequest,
  PendingReviewsResponse,
} from "../types/api";

export const reviewsApi = {
  async createReview(data: CreateReviewRequest, token: string): Promise<CreateReviewResponse> {
    return apiRequest<CreateReviewResponse>("/reviews", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async getProductReviews(productId: string, limit?: number, offset?: number): Promise<ProductReviewsResponse> {
    const queryParams = new URLSearchParams();
    if (limit !== undefined) queryParams.append("limit", limit.toString());
    if (offset !== undefined) queryParams.append("offset", offset.toString());

    return apiRequest<ProductReviewsResponse>(`/reviews/product/${productId}?${queryParams.toString()}`);
  },

  async getReview(reviewId: string): Promise<ReviewResponse> {
    return apiRequest<ReviewResponse>(`/reviews/${reviewId}`);
  },

  async getMyReviews(token: string, limit?: number, offset?: number): Promise<MyReviewsResponse> {
    const queryParams = new URLSearchParams();
    if (limit !== undefined) queryParams.append("limit", limit.toString());
    if (offset !== undefined) queryParams.append("offset", offset.toString());

    return apiRequest<MyReviewsResponse>(`/reviews/my-reviews?${queryParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async updateReview(reviewId: string, data: UpdateReviewRequest, token: string): Promise<void> {
    return apiRequest<void>(`/reviews/${reviewId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async deleteReview(reviewId: string, token: string): Promise<void> {
    return apiRequest<void>(`/reviews/${reviewId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async voteOnReview(reviewId: string, data: VoteReviewRequest, token: string): Promise<void> {
    return apiRequest<void>(`/reviews/${reviewId}/vote`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async getPendingReviews(token: string): Promise<PendingReviewsResponse> {
    return apiRequest<PendingReviewsResponse>("/reviews/pending", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async approveReview(reviewId: string, token: string): Promise<void> {
    return apiRequest<void>(`/reviews/${reviewId}/approve`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async rejectReview(reviewId: string, token: string): Promise<void> {
    return apiRequest<void>(`/reviews/${reviewId}/reject`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
